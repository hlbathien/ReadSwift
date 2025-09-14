# ReadSwift (Open SwiftRead Clone)

Open-source Chromium extension providing Rapid Serial Visual Presentation (RSVP) speed reading for web pages, PDFs, and EPUBs.

Status: Core implementation is in place (RSVP engine, tokenizer, ORP logic, scheduler with pause multipliers, PDF/EPUB ingestion, text-to-speech scaffold, theming, keyboard and command shortcuts). Remaining polish tasks: accessibility audit, RTL refinement, improved error messages, screenshots, and performance profiling.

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
Install dependencies (exact versions) then start development mode:
```
npm install --save-exact
npm run dev
```
Production build:
```
npm run build
```
Then load the `dist/` directory as an unpacked extension in Chrome or Edge.

## License
MIT

### Third-Party Attributions
- @mozilla/readability (MPL-2.0)
- pdfjs-dist (Apache-2.0)
- epub.js (BSD)
- React (MIT)
- Tailwind CSS (MIT)
- OpenSpritz / Spray (MIT inspiration for ORP logic)
