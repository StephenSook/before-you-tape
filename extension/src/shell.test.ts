import { expect, it, vi } from "vitest";
import manifest from "../manifest.json";
import { onToolbarClick } from "./toolbar";
import { initial, reduce } from "./panel/state";

const webTab = { id: 7, title: "Kettle", url: "https://shop.example/p/1" };

it("opens the panel before any await, so the click is still the user's gesture", () => {
  const order: string[] = [];
  onToolbarClick(webTab, { open: async () => { order.push("open"); } });
  expect(order).toEqual(["open"]);
});

it("does nothing for a click with no tab id", () => {
  const open = vi.fn(async () => {});
  onToolbarClick({}, { open });
  expect(open).not.toHaveBeenCalled();
});

it("starts on the notice until the sender agrees", () => {
  expect(reduce(initial(), { type: "opened", agreed: false }).phase).toBe("notice");
  expect(reduce(initial(), { type: "opened", agreed: true }).phase).toBe("idle");
});

it("asks for exactly two permissions, and none that reads tabs or pages", () => {
  expect([...manifest.permissions].sort()).toEqual(["sidePanel", "storage"]);
  for (const permission of ["activeTab", "tabs", "scripting"]) expect(manifest.permissions).not.toContain(permission);
  for (const key of ["host_permissions", "optional_host_permissions", "content_scripts"]) {
    expect(manifest).not.toHaveProperty(key);
  }
});

it("the worker opens the panel for the clicked tab and stores nothing", async () => {
  const open = vi.fn(async () => {});
  const set = vi.fn(async () => {});
  const stub = vi.fn<(tab: { id: number; windowId: number; title: string; url: string }) => void>();
  const addListener = vi.fn((listener: typeof stub) => { stub.mockImplementation(listener); });
  vi.stubGlobal("chrome", {
    action: { onClicked: { addListener } },
    sidePanel: { open },
    storage: { local: { get: async () => ({ agreed: true }), set }, session: { set } },
  });
  try {
    await import("./background");
    stub({ ...webTab, windowId: 1 });
    stub({ ...webTab, id: 8, windowId: 2, title: "Scarf" });
    expect(open).toHaveBeenCalledWith({ tabId: 7 });
    expect(open).toHaveBeenCalledWith({ tabId: 8 });
    expect(set).not.toHaveBeenCalled();
  } finally {
    vi.unstubAllGlobals();
  }
});
