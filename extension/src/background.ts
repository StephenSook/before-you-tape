import { onToolbarClick, type ExtensionChrome } from "./toolbar";

declare const chrome: ExtensionChrome;

chrome.action.onClicked.addListener((tab) => {
  onToolbarClick(tab, { open: (options) => chrome.sidePanel.open(options) });
});
