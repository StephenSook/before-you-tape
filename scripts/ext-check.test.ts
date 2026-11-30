// @vitest-environment node
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import sourceManifest from "../extension/manifest.json";
import { checkPackage, draftVersion, packageLimits } from "./ext-check";

const dirs: string[] = [];
const limits = { minFiles: 5, maxBytes: 8_000 };

function scratch(): string {
  const dir = mkdtempSync(join(tmpdir(), "byt-ext-check-"));
  dirs.push(dir);
  return dir;
}

function fixture(changes: Record<string, unknown> = {}): string {
  const dir = scratch();
  writeFileSync(join(dir, "manifest.json"), JSON.stringify({ ...sourceManifest, ...changes }));
  writeFileSync(join(dir, "background.js"), "chrome.action.onClicked.addListener(() => chrome.sidePanel.open({}));");
  writeFileSync(join(dir, "sidepanel.html"), '<script type="module" src="./sidepanel.js"></script>');
  // The store version's three positive controls: the verdict and the two on-device ones.
  writeFileSync(join(dir, "sidepanel.js"),
    'chrome.storage.local.get([]); document.title = "Take it out"; const mode = "only_on_device"; globalThis.LanguageModel;');
  writeFileSync(join(dir, "extension-privacy.html"), "<h1>Privacy</h1>");
  mkdirSync(join(dir, "icons"));
  for (const size of [16, 32, 48, 128]) copyFileSync(`extension/icons/icon-${size}.png`, join(dir, `icons/icon-${size}.png`));
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it("fails on a reCAPTCHA URL in the zip", () => {
  const dir = fixture();
  expect(checkPackage(dir, limits).ok).toBe(true);
  writeFileSync(join(dir, "bad.js"), "https://www.google.com/recaptcha/enterprise.js");
  expect(checkPackage(dir, limits).messages.join(" ")).toMatch(/bad\.js.*recaptcha/i);
});

it("fails on an unused permission", () => {
  const dir = fixture();
  writeFileSync(join(dir, "background.js"), "chrome.sidePanel.open({});");
  expect(checkPackage(dir, limits).messages.join(" ")).toMatch(/action\.onClicked/);
  expect(checkPackage(fixture({ permissions: [...sourceManifest.permissions, "tabs"] }), limits).ok).toBe(false);
  expect(checkPackage(fixture({ permissions: [...sourceManifest.permissions, "activeTab"] }), limits).ok).toBe(false);
});

it("fails when a permission's API is reached only through a renamed object", () => {
  // The store rejected 0.1.1 for storage: the bundle reached chrome.storage through a destructured object,
  // so its automated check found no call. Each permission needs a literal chrome.* call in the package.
  const panel = fixture();
  writeFileSync(join(panel, "sidepanel.js"),
    'var{storage:s}=globalThis.chrome;s.local.get([]); document.title = "Take it out"; const mode = "only_on_device"; globalThis.LanguageModel;');
  expect(checkPackage(panel, limits).messages.join(" ")).toMatch(/chrome\.storage\.local/);
  const worker = fixture();
  writeFileSync(join(worker, "background.js"), "var n=globalThis.chrome;n.action.onClicked.addListener(()=>n.sidePanel.open({}));");
  const messages = checkPackage(worker, limits).messages.join(" ");
  expect(messages).toMatch(/chrome\.action\.onClicked/);
  expect(messages).toMatch(/chrome\.sidePanel\.open/);
});

it("fails when the manifest carries a key", () => {
  expect(checkPackage(fixture({ key: "abc" }), limits).messages.join(" ")).toMatch(/manifest.*key/i);
});

it("fails when an icon the manifest names is missing, or there is no 128 px icon", () => {
  const dir = fixture();
  rmSync(join(dir, "icons/icon-48.png"));
  expect(checkPackage(dir, limits).messages.join(" ")).toContain("Missing icon: icons/icon-48.png.");
  const noIcons: Record<string, unknown> = { ...sourceManifest };
  delete noIcons.icons;
  const bare = fixture();
  writeFileSync(join(bare, "manifest.json"), JSON.stringify(noIcons));
  expect(checkPackage(bare, limits).messages.join(" ")).toContain("Expected a 128 px icon in the manifest.");
});

it("reads both icon lists, and accepts a single-path toolbar icon", () => {
  const top = fixture({ icons: { ...sourceManifest.icons, 48: "icons/top-only.png" } });
  expect(checkPackage(top, limits).messages).toContain("Missing icon: icons/top-only.png.");
  const action = fixture({ action: { ...sourceManifest.action, default_icon: { 16: "icons/toolbar-only.png" } } });
  expect(checkPackage(action, limits).messages).toContain("Missing icon: icons/toolbar-only.png.");
  const single = fixture({ action: { ...sourceManifest.action, default_icon: "icons/icon-16.png" } });
  expect(checkPackage(single, limits)).toEqual({ ok: true, messages: [] });
});

it("fails when an icon is not a PNG of its named size", () => {
  const text = fixture();
  writeFileSync(join(text, "icons/icon-128.png"), "png");
  expect(checkPackage(text, limits).messages).toContain("icons/icon-128.png is not a 128 x 128 PNG.");
  const wrongSize = fixture();
  copyFileSync("extension/icons/icon-48.png", join(wrongSize, "icons/icon-128.png"));
  expect(checkPackage(wrongSize, limits).messages).toContain("icons/icon-128.png is not a 128 x 128 PNG.");
});

it("fails without a store summary, or with one over 132 characters", () => {
  const message = "Expected a manifest description of 1 to 132 characters.";
  expect(checkPackage(fixture(), limits).messages).not.toContain(message);
  expect(checkPackage(fixture({ description: "x".repeat(133) }), limits).messages).toContain(message);
  const noSummary: Record<string, unknown> = { ...sourceManifest };
  delete noSummary.description;
  const bare = fixture();
  writeFileSync(join(bare, "manifest.json"), JSON.stringify(noSummary));
  expect(checkPackage(bare, limits).messages).toContain(message);
});

it("fails on an empty or tiny package", () => {
  expect(checkPackage(scratch(), limits).messages.join(" ")).toMatch(/expected at least/);
});

it("fails when a positive control string is missing", () => {
  const dir = fixture();
  writeFileSync(join(dir, "sidepanel.js"), "chrome.storage.local.get([]);");
  expect(checkPackage(dir, limits).messages.join(" ")).toMatch(/Take it out/);
});

it("requires both on-device controls for a store version", () => {
  // The source manifest carries the current store version, which must match the changelog's newest version.
  expect(sourceManifest.version).not.toBe(draftVersion);
  const dir = fixture();
  expect(checkPackage(dir, limits).ok).toBe(true);
  writeFileSync(join(dir, "sidepanel.js"), 'chrome.storage.local.get([]); document.title = "Take it out";');
  const messages = checkPackage(dir, limits).messages.join(" ");
  expect(messages).toContain("only_on_device");
  expect(messages).toContain("LanguageModel");
});

it("fails on oversized packages and symbolic links", () => {
  const dir = fixture();
  expect(checkPackage(dir, { ...limits, maxBytes: 1 }).messages.join(" ")).toMatch(/expected at most/);
  symlinkSync(join(dir, "sidepanel.js"), join(dir, "extra.js"));
  expect(checkPackage(dir, limits).messages.join(" ")).toMatch(/extra\.js/);
});

it("passes the real build", () => {
  const dir = scratch();
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "-c", "extension/vite.config.ts", "--outDir", dir, "--emptyOutDir"], {
    env: { ...process.env, NODE_ENV: "production" },
  });
  expect(checkPackage(dir, packageLimits)).toEqual({ ok: true, messages: [] });
  expect(readFileSync(join(dir, "extension-privacy.html"), "utf8")).toEqual(readFileSync("public/extension-privacy.html", "utf8"));
});
