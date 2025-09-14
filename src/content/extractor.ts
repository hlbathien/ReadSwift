import { Readability } from '@mozilla/readability';

function extractArticle(): string {
  try {
    const doc = document.cloneNode(true) as Document;
    const article = new Readability(doc).parse();
    const text = (article?.textContent || document.body.innerText || '').trim();
    return text;
  } catch (e) {
    console.error('Extraction failed', e);
    return document.body.innerText || '';
  }
}

chrome.runtime.onMessage.addListener((msg, _sender, _respond) => {
  if (msg?.type === 'READSWIFT_REQUEST_PAGE') {
    const text = extractArticle();
    chrome.runtime.sendMessage({ type: 'READSWIFT_PAGE_CONTENT', payload: { text } });
  }
});
