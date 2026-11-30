// The toolbar button only opens the side panel for the clicked tab. The extension has no activeTab, tabs or
// host permission, so Chrome never gives it the tab's title, link or page.
interface ToolbarTab {
  id?: number;
}

interface ToolbarApi {
  open(options: { tabId: number }): Promise<void>;
}

interface StorageArea {
  get(keys: string[]): Promise<Record<string, unknown>>;
  set(values: Record<string, unknown>): Promise<void>;
  clear(): Promise<void>;
}

interface ExtensionChrome {
  action: { onClicked: { addListener(listener: (tab: ToolbarTab) => void): void } };
  sidePanel: ToolbarApi;
  storage: { local: StorageArea };
}

export function extensionChrome(): ExtensionChrome {
  return (globalThis as typeof globalThis & { chrome: ExtensionChrome }).chrome;
}

// Opens the panel before any await, so the click is still the user's gesture.
export function onToolbarClick(tab: ToolbarTab, api: ToolbarApi): void {
  if (tab.id === undefined) return;
  void api.open({ tabId: tab.id }).catch(() => {
    // Chrome can reject if the clicked tab closes before the panel opens.
  });
}
