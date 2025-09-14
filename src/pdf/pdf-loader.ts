import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
// Placeholder: full implementation to stream pages and emit progress events will follow.
GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('pdf/pdf-worker.js');

export async function extractPdfText(fileOrUrl: string | File, onProgress?: (p: number)=>void): Promise<string> {
  const data = typeof fileOrUrl === 'string' ? fileOrUrl : URL.createObjectURL(fileOrUrl);
  const loadingTask = getDocument(data);
  const pdf = await loadingTask.promise;
  let full = '';
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const tc = await page.getTextContent();
    full += tc.items.map((i:any)=> i.str).join(' ') + '\n';
    onProgress?.(p / pdf.numPages);
  }
  if (fileOrUrl instanceof File) URL.revokeObjectURL(data);
  return full;
}
