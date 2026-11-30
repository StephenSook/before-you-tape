# Extension changelog

## 0.1.2

### Store resubmission (2026-11-30 14:28:49 EST)

- Version 0.1.2 is the package for the Chrome Web Store after the 0.1.1 rejection, with sidePanel and storage as its only permissions and a literal chrome.* call for each. Source: Chrome Web Store rejection notice. Verified: ext:build and ext:check pass; the full suite passes.

## 0.1.1

### Store resubmission (2026-11-30 01:02:54 EST)

- Version 0.1.1 is the package resubmitted to the Chrome Web Store after the 0.1.0 rejection, with sidePanel and storage as its only permissions. Source: Chrome Web Store rejection notice. Verified: ext:build and ext:check pass; the full suite passes.
- Fix-forward (2026-11-30 01:04:22 EST): the store-version check test had pinned the version 0.1.0, so the bump to 0.1.1 failed it. It now uses the source manifest's version and asserts that version is not the 0.0.1 draft. Verified: the full suite passes (1,343 tests).

### Literal chrome calls for every permission (2026-11-30 14:28:33 EST)

- The Chrome Web Store rejected 0.1.1 (violation "Purple Potassium") for requesting storage without using it. The panel did use it, for the first-run agreement, the cloud consent and the cached rule edition, but it reached chrome.storage through a destructured object, so the minified bundle had no chrome.storage call for the store's automated check to find. The panel now calls chrome.storage.local directly, and the worker calls chrome.action.onClicked.addListener and chrome.sidePanel.open directly. The package check now requires those literal calls; before, it accepted any word "storage", which the Firebase package names in the bundle already matched. Source: Chrome Web Store rejection notice. Verified: the new package check test failed against the old check and passes; the built bundle has chrome.storage.local get, set and clear, chrome.action.onClicked.addListener and chrome.sidePanel.open; ext:build, ext:check, lint, typecheck, the full suite (1,344 tests), build, tone, guard and hygiene pass.

## 0.1.0

### Store version (2026-11-29 23:52:57 EST)

- The manifest moves from the 0.0.1 typed draft to 0.1.0, the first version for the Chrome Web Store. A store version must carry both on-device controls (`only_on_device` and `LanguageModel`) besides the verdict, and the package check now applies that rule to the real build. The check test's fixture carries all three controls, and the store-version test removes the two on-device ones to see it fail. Source: Chrome Web Store upload prep. Verified: ext:build and ext:check pass on the real build; the full suite passes.

### Store summary (2026-11-29 23:57:40 EST)

- The manifest now has a description, which the Chrome Web Store shows as the listing summary (109 characters). The package check now fails when the description is missing or longer than 132 characters. Source: Chrome Web Store upload prep. Verified: the new test failed with the old checker and passes; ext:build and ext:check pass.

### Icon checks hold (2026-11-30 00:06:58 EST)

- The package check now reads each icon named under a size key and fails unless it is a PNG of that size, so a text file or a 48 px image named as the 128 px icon no longer passes. It accepts a single-path toolbar icon, which Chrome allows, instead of reading the path letter by letter. New tests name a path in only one icon list each, so dropping either list from the check fails a test. Source: second-model review of this change. Verified: the two new tests failed with the previous checker and pass; ext:build and ext:check pass.

### Bridge opens to the store item (2026-11-30 00:21:11 EST)

- The Chrome Web Store assigned the item ID `afklchepbfmniiejifmecmokekbmmccd` at the first upload of 0.1.0. The hosting policy for `/ext-bridge.html` now names `chrome-extension://afklchepbfmniiejifmecmokekbmmccd` as its only allowed parent instead of `'none'`, and the bridge's message handler reads the same header, so it answers that origin and no other. The README sentence about the closed bridge and the S-EXT-2 status now say this. Source: Chrome Web Store upload. Verified: the updated build test failed against the old policy and passes; it also checks the handler's parsed parent list. The cloud path itself is NOT RUN: it needs the extension installed from the store.

### No activeTab: the toolbar only opens the panel (2026-11-30 01:02:12 EST)

- The Chrome Web Store rejected 0.1.0 (violation "Purple Potassium") for requesting activeTab without using it: the panel read the clicked tab's title and link from the tab object, which its automated check cannot see. The extension now asks for sidePanel and storage only. The toolbar button opens the panel and reads nothing from the tab, and the "From the tab you clicked" line and its Use it button are gone, with the session storage they used. The first-run notice, the packaged and hosted privacy page and the S-EXT-1 steps no longer mention a tab's title or link. Source: Chrome Web Store rejection notice. Verified: new tests show a toolbar click opens the panel without reading the tab's title or link and stores nothing, and the package check now refuses activeTab; the full suite, ext:build and ext:check pass.

## 0.0.1

### Task 1 - Lane setup (2026-11-18 16:05:21 EST)

- Added the extension build entry and wired extension files into tests, types, lint, tone and the model guard.
- Added a test for engine copies in tracked and untracked extension source.
- The pinned Chrome types are absent in the offline install. No dependency was added.
- Git cannot create `.git/index.lock` in this sandbox. Changes are in the working tree.
- Layout tests: red 1 (4 failed), green 0 (4 passed). See `tests/extension/layout.test.ts`.
- `edition:check`, `tone`, and `guard` hit a sandbox socket error. Running each script with `node --import tsx` returned 0. `ext:build` and `ext:check` await Tasks 3 and 8.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 1, ext:check 1.
### Task 3 - Manifest and panel shell (2026-11-18 16:09:36 EST)

- Built the Manifest V3 shell, toolbar worker, and session-only tab handoff.
- Shell tests: red 1 (missing manifest), green 0 (4 passed). See `extension/src/shell.test.ts`.
- Built and checked a local draft zip. Unpacked Chrome, screenshots, and store upload were outside the local verification. Package checks await Task 8.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 0, ext:check 1.

### Task 4 - Typed verdicts (2026-11-18 16:11:55 EST)

- Added the typed form, shared-engine check, verdict icons, reason, and follow-up answer.
- Typed and verdict tests: red 1 (two missing modules), green 0 (6 passed). See `extension/src/check.test.ts` and `extension/src/panel/Verdict.test.tsx`.
- Verified the loose power bank rule separately from the installed battery limit. A real browser layout check remains open.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 0, ext:check 1.

### Task 5 - Rule edition updates (2026-11-18 16:14:14 EST)

- Added a credential-free edition fetch after agreement, plus cached and bundled fallbacks. The engine still decides freshness.
- Web builds emit the exact edition bytes. Hosting headers are configured for that file. Deployment, live CORS, and the hosted monitor were outside local verification.
- Edition tests: red 1 (missing module and build asset), green 0 (7 passed). See `extension/src/edition.test.ts` and `tests/extension/edition-build.test.ts`. The emitted file also passed a direct byte comparison.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 0, ext:check 1.

### Task 7 - Consent and privacy (2026-11-18 16:16:34 EST)

- Added the first-run agreement, separate cloud preference, Clear action, and packaged privacy page. Cloud checks are off in this draft.
- Notice and privacy tests: red 1 (5 failed), green 0 (13 passed across the focused suites). See `extension/src/panel/Notice.test.tsx` and `tests/extension/privacy.test.ts`.
- The privacy contact email still needs to be supplied.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 0, ext:check 1.

### Task 8 - Package checks and typed draft zip (2026-11-18 16:22:21 EST)

- Added package checks, sorted zip output, CI steps, and a local release record. Store versions require the two on-device controls. The 0.0.1 typed draft uses the verdict control.
- Package tests: red 1 (missing checker), green 0 (8 passed). See `scripts/ext-check.test.ts`.
- Final integration regressions: red 1 (2 failed), green 0 (19 passed across the focused suites). Added window-scoped tab storage and the cloud-off link.
- Full suite: 483 tests passed. `ext:zip` and archive verification returned 0. The forbidden URL control and the untracked engine-copy control each returned 1.
- The Node loader fallback returned 0 for each of `edition:check`, `tone`, and `guard`. The npm wrapper exit codes below are the original results.

- npm exit codes: edition:check 1, lint 0, typecheck 0, test 0, build 0, tone 1, guard 1, ext:build 0, ext:check 0.

- 2026-11-18 17:06 EST: all nine checks re-run bare outside the sandbox on this tree: edition:check 0, lint 0, typecheck 0, test 0, build 0, tone 0, guard 0, ext:build 0, ext:check 0. The earlier 1s for edition:check, tone and guard were a sandbox socket error in the tsx launcher, not failures. Source: review.

### Main merge (2026-11-20 21:06:50 EST)

- Source: Task 6 prerequisite. Merged main's engine, shared contract and Firebase AI Logic files. Kept main's hosting headers and added the extension's rule-file headers to that same list. The hosting test caught the duplicate key after Git's automatic merge (red 1, green 0).
- npm exit codes: edition:check 0, lint 0, typecheck 0, test 0, build 0, tone 0, guard 0, ext:build 0, ext:check 0.

### Task 6 - Read product text on the laptop (2026-11-20 21:14:49 EST)

- Source: Task 6. Added a text-only Firebase AI Logic port behind the shared device guard. The panel uses an inert Firebase config and the existing download routine. It grounds model numbers, lets the sender edit the item and confirm its type, and sends the result through the shared engine.
- Main now takes the local date in the fourth argument to resolveDestination. The panel passes it so an announced suspension applies on its start date. The web app's default availability options and photo bindings retain their behavior.
- Focused tests: red 1, green 0 (57 passed). The scheduled-suspension regression reproduced separately with exit 1. S-EXT-1 and S-EXT-3: NOT RUN. The quality protocol SHA-256 follows.
- S-EXT-3 protocol SHA-256: 90cda7196cde68d1c7812de7315268bcf2d26ca2699588f57194bdc35cd04bc8.
- npm exit codes: edition:check 0, lint 0, typecheck 0, test 0, build 0, tone 0, guard 0, ext:build 0, ext:check 0.

### Task 10 - Open the cloud bridge after consent (2026-11-20 21:26:58 EST)

- Source: Task 10. Added a hosted bridge and a closed message protocol. The panel opens the frame after Allow, sends pasted text only on Read in the cloud, and closes the frame on withdrawal or failure. Replies use the shared item parser and grounding before the rules engine sees the item.
- Main exposes remoteConfigSource and getAi(true). The bridge uses those with the web app's App Check initializer, anonymous sign-in and killCloud. Its hosting policy denies all parents until the real extension ID is known.
- Focused tests: red 1, green 0 (38 passed). The late reply after consent withdrawal reproduced with exit 1. The direct SDK control verifies the request using an intercepted refusal. S-EXT-2 and the real provider refusal are NOT RUN. Playwright Chromium exited before loading the panel, so the browser smoke is NOT VERIFIED.
- npm exit codes: edition:check 0, lint 0, typecheck 0, test 0, build 0, tone 0, guard 0, ext:build 0, ext:check 0.

### Follow-up - Cloud checks stay on after a reopen (2026-11-21 05:35:38 EST)

- The side panel opens the cloud check again when it reopens with cloud checks already allowed (the stored choice it opened with), once, and says "Cloud checks are on in this panel." when the bridge is ready; it still sends nothing until Read in the cloud is pressed, and a stored Not now stays off. Source: review of #121. Verified: new panel tests (a stored Allow opens it and says on; a stored Not now stays off; an Allow in the panel opens it only once) failed first and pass; ext:build, ext:check and the full suite pass.

### Store icons (2026-11-29 23:51:13 EST)

- The package now carries 16, 32, 48 and 128 px icons, resized from the web app's own `public/icons/icon-512.png`, and the manifest names them for the toolbar and the Chrome Web Store. The package check now fails when the manifest has no 128 px icon or names an icon the zip lacks. Source: Chrome Web Store upload prep. Verified: the new check test failed with the old checker (1 failed) and passes with the new one; ext:build and ext:check pass (11 files, 377,848 bytes).
