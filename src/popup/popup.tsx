import React from 'react';
import { createRoot } from 'react-dom/client';

const Popup: React.FC = () => {
  function openReader() { chrome.runtime.sendMessage({ type: 'READSWIFT_OPEN_READER'}); }
  function readSelection() { chrome.tabs.query({active:true,currentWindow:true}, tabs => {
    if (tabs[0]?.id) chrome.tabs.sendMessage(tabs[0].id, { type: 'READSWIFT_REQUEST_SELECTION'});
  }); }
  function readPage() { chrome.tabs.query({active:true,currentWindow:true}, tabs => {
    if (tabs[0]?.id) chrome.tabs.sendMessage(tabs[0].id, { type: 'READSWIFT_REQUEST_PAGE'});
  }); }
  function onFile(e: React.ChangeEvent<HTMLInputElement>, kind: 'pdf'|'epub') {
    const file = e.target.files?.[0];
    if (!file) return;
    chrome.runtime.sendMessage({ type: 'READSWIFT_OPEN_READER' }, () => {
      // Reader will implement file ingestion future step (message passing or storage)
      const reader = new FileReader();
      reader.onload = () => {
        chrome.storage.local.set({ pendingFile: { kind, name: file.name, data: reader.result } });
      };
      reader.readAsDataURL(file);
    });
  }
  return <div style={{padding:12, minWidth:260, fontFamily:'sans-serif'}}>
    <h1 style={{fontSize:'1.1rem',marginTop:0}}>ReadSwift</h1>
    <button onClick={readSelection} aria-label="Read selected text">Read selection</button><br />
    <button onClick={readPage} aria-label="Extract and read main article">Read page</button><br />
  <button onClick={openReader} aria-label="Open reader to paste or load text">Open reader</button><br />
  <label style={{display:'block',marginTop:8}}>Open PDF <input type="file" aria-label="Open PDF file" accept="application/pdf" onChange={e=>onFile(e,'pdf')} /></label>
  <label style={{display:'block',marginTop:4}}>Open EPUB <input type="file" aria-label="Open EPUB file" accept="application/epub+zip,.epub" onChange={e=>onFile(e,'epub')} /></label>
  </div>;
};

createRoot(document.getElementById('root')!).render(<Popup />);
