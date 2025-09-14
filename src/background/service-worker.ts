let readerTabId: number | null = null;

function openReaderIfNeeded(cb?: () => void) {
  if (readerTabId) { cb?.(); return; }
  // Try new path (public manifest) then fallback
  const url = chrome.runtime.getURL('reader/reader.html');
  chrome.tabs.create({ url }, (tab) => { readerTabId = tab?.id ?? null; cb?.(); });
}

chrome.tabs.onRemoved.addListener((id) => { if (id === readerTabId) readerTabId = null; });

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'readswift-selection',
    title: 'SwiftRead selected text',
    contexts: ['selection']
  });
});

chrome.commands.onCommand.addListener((command) => {
  if (!readerTabId) return;
  chrome.tabs.sendMessage(readerTabId, { type: 'READSWIFT_COMMAND', command });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === 'readswift-selection' && tab?.id) {
    // request selection, then open reader and forward when received
    openReaderIfNeeded(() => {
      chrome.tabs.sendMessage(tab.id!, { type: 'READSWIFT_REQUEST_SELECTION' });
    });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'READSWIFT_OPEN_READER') {
    openReaderIfNeeded();
  } else if (msg?.type === 'READSWIFT_SELECTION_CONTENT' || msg?.type === 'READSWIFT_PAGE_CONTENT') {
    openReaderIfNeeded(() => {
      if (readerTabId) chrome.tabs.sendMessage(readerTabId, msg);
    });
  } else if (msg?.type === 'READSWIFT_REQUEST_PAGE_FROM_BG') {
    // active tab page extraction
    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      const active = tabs[0];
      if (active?.id) chrome.tabs.sendMessage(active.id, { type: 'READSWIFT_REQUEST_PAGE' });
    });
  }
  sendResponse?.();
  return true;
});
