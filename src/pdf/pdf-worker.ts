// Entry that bundles the PDF.js worker so it can be loaded via chrome.runtime.getURL
// Import worker module so Vite bundles it (mjs variant)
import 'pdfjs-dist/build/pdf.worker.mjs';