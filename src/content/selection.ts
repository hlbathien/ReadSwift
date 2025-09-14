chrome.runtime.onMessage.addListener((msg, _sender, _respond) => {
  if (msg?.type === 'READSWIFT_REQUEST_SELECTION') {
    const text = window.getSelection()?.toString() || '';
    chrome.runtime.sendMessage({ type: 'READSWIFT_SELECTION_CONTENT', payload: { text } });
  }
});
