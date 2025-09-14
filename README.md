# ReadSwift (Open SwiftRead Clone)

Open-source Chromium extension providing RSVP (Rapid Serial Visual Presentation) speed reading for web pages, PDFs, and EPUBs.

Status: Core implementation largely in place (RSVP engine, tokenizer, ORP, scheduler with multipliers, dynamic PDF/EPUB ingestion, TTS scaffold, theming, keyboard + command shortcuts). Remaining polishing: full accessibility audit, RTL visual refinement, advanced error UI, screenshots.

## Features (Implemented / Planned)
- [x] Project scaffolding / build config
- [x] Manifest V3 (commands, context menu)
- [x] Tokenizer + ORP + pause multipliers
- [x] Scheduler (sentence/comma/long-word multipliers, dynamic WPM)
- [x] Popup (selection / page / reader / file ingest)
- [x] Selection & article extraction content scripts
- [x] PDF parsing (PDF.js) with progress
- [x] EPUB parsing (epub.js) with progress
- [x] Dynamic imports for heavy loaders (code-splitting)
- [x] Reader UI (controls, progress seek, theme picker, voice picker)
- [x] Sync settings (chrome.storage.sync)
- [x] TTS scaffold + voice selection
- [x] Keyboard + command shortcuts
- [x] Custom theme colors & pivot highlight
- [ ] Editable pause multipliers & step sizes in options UI
- [ ] Enhanced error handling / fallback suggestions
- [ ] RTL layout polish & pivot alignment
- [ ] Accessibility: ARIA roles audit, focus order, contrast validation
- [ ] Performance profiling @ 900–1200 WPM
- [ ] Screenshots & documentation polish

## Development
Install dependencies then run dev build:
```
npm install --save-exact
npm run dev
```
Build:
```
npm run build
```
Load `dist/` as unpacked extension in Chrome.

## License
MIT

### Third-Party Attributions (initial list)
- @mozilla/readability (MPL-2.0)
- pdfjs-dist (Apache-2.0)
- epub.js (BSD)
- React (MIT)
- Tailwind CSS (MIT)
- OpenSpritz/Spray inspiration (MIT)
