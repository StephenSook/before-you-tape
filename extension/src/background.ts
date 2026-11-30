import { extensionChrome, onToolbarClick } from "./toolbar";

const api = extensionChrome();

api.action.onClicked.addListener((tab) => {
  onToolbarClick(tab, { open: (options) => api.sidePanel.open(options) });
});
