Below is a ready-to-run **master prompt** you can paste into a GPT-5 Coding Agent. It’s explicit, end-to-end, and leaves nothing to inference.

---

# MASTER PROMPT — Clone “SwiftRead” (Chromium Desktop) Using Only Popular Open-Source Resources

You are **GPT-5 Coding Agent**. Build a full, production-quality clone of the **SwiftRead** browser extension for **Chromium-based desktop browsers (Chrome, Edge)** that implements **Rapid Serial Visual Presentation (RSVP)** reading for **web page text, PDF, and EPUB** content. Use **only** open-source resources (licenses: MIT/BSD/Apache/MPL-2.0 or similar permissive). **Do not use** proprietary SDKs, paid APIs, cloud services, telemetry, or usage tracking.

You must deliver a **working extension** with complete source code and documentation inside a single repository. Follow the exact specs, library choices, file tree, APIs, behaviors, and acceptance tests below. Do not improvise alternatives.

---

## 0) Project guardrails

* **Scope**: Desktop Chromium browsers only (Chrome/Edge). No mobile.
* **Feature parity** (required):

  * RSVP reader for: (a) selected on-page text, (b) auto-extracted main article text, (c) pasted/typed text, (d) PDF files, (e) EPUB files.
  * Controls: play/pause, WPM adjust, rewind/forward, progress indicator, dark/light themes, font & size choices, color themes, punctuation/long-word pauses, focal letter highlight (ORP).
  * Keyboard shortcuts (play/pause, speed ±, rewind/forward, open reader).
  * Persistent settings (sync if available).
  * Optional **Text-to-Speech** using the **Web Speech API** (no third-party voices).
* **Licensing**: Project under **MIT**; include ATTRIBUTION and LICENSE notices for all third-party libs.
* **No analytics**, no network calls except for loading extension assets and user-opened files/URLs.

---

## 1) Tech stack (pin exact versions at install time)

Install all dependencies with **`--save-exact`** to pin versions in `package.json`:

* **Language**: TypeScript (strict).
* **Bundler**: Vite (build background/service worker, content scripts, and pages).
* **Styling**: Tailwind CSS (MIT).
* **RSVP/ORP algorithm**: Start from **OpenSpritz/Spray** implementation (MIT) and refactor into TS modules. ([GitHub][1])
* **Article extraction**: **@mozilla/readability** (Readability.js). ([GitHub][2])
* **PDF**: **PDF.js** (Apache-2.0). Use `getDocument` + `getPage(n).getTextContent()` for extraction. ([mozilla.github.io][3])
* **EPUB**: **epub.js** (Free BSD). ([GitHub][4])
* **TTS**: **Web Speech API** (`window.speechSynthesis`, `SpeechSynthesisUtterance`). ([developer.mozilla.org][5])

---

## 2) Repository layout (exact)

```
swiftread-clone/
  LICENSE
  README.md
  package.json
  tsconfig.json
  vite.config.ts
  postcss.config.cjs
  tailwind.config.cjs
  src/
    manifest.json
    background/
      service-worker.ts
    content/
      extractor.ts          // uses Readability to extract main article
      selection.ts          // reads window.getSelection()
      inject-overlay.ts     // optional in-page overlay launcher
    reader/
      reader.html
      reader.tsx
      reader.css
      components/
        Controls.tsx
        Progress.tsx
        ThemePicker.tsx
        VoicePicker.tsx
      rsvp/
        tokenize.ts
        orp.ts
        scheduler.ts
        renderer.ts
    popup/
      popup.html
      popup.tsx
    options/
      options.html
      options.tsx
    epub/
      epub-loader.ts
    pdf/
      pdf-loader.ts
    storage/
      settings.ts
    common/
      messaging.ts
      types.ts
      dom.ts
  public/
    icons/ (16/32/48/128 png)
```

Use React for the reader/popup/options UIs (via Vite React template). No external UI kit beyond Tailwind.

---

## 3) Chrome extension manifest (Manifest V3)

`src/manifest.json` (fill placeholders literally):

```json
{
  "manifest_version": 3,
  "name": "SwiftRead (Open Clone)",
  "short_name": "SwiftRead Clone",
  "description": "RSVP speed reader for web pages, PDFs, and EPUBs. Open-source implementation.",
  "version": "1.0.0",
  "action": { "default_popup": "popup/popup.html" },
  "background": { "service_worker": "background/service-worker.js", "type": "module" },
  "permissions": ["activeTab", "scripting", "storage", "contextMenus"],
  "host_permissions": ["<all_urls>"],
  "icons": { "16": "icons/16.png", "32": "icons/32.png", "48": "icons/48.png", "128": "icons/128.png" },
  "commands": {
    "open-reader": { "suggested_key": { "default": "Alt+V" }, "description": "Open reader" },
    "toggle-play-pause": { "suggested_key": { "default": "Alt+P" }, "description": "Play/Pause" },
    "speed-up": { "suggested_key": { "default": "Alt+Up" }, "description": "Increase WPM" },
    "speed-down": { "suggested_key": { "default": "Alt+Down" }, "description": "Decrease WPM" },
    "rewind": { "suggested_key": { "default": "Alt+Left" }, "description": "Rewind" },
    "forward": { "suggested_key": { "default": "Alt+Right" }, "description": "Forward" }
  },
  "options_page": "options/options.html"
}
```

---

## 4) UX surfaces and flows (must implement exactly)

### 4.1 Popup

* Buttons: **Read selection**, **Read page**, **Open reader** (paste text), **Open PDF/EPUB** (file input).
* Shows current WPM, theme, last used mode. Saves to storage on change.

### 4.2 Context menu

* On install, create: **“SwiftRead selected text”** (visible when selection exists). Sends selection to reader. ([Chrome Web Store][6])

### 4.3 Reader page (`reader.html`)

* Full-screen, distraction-free layout (centered RSVP word area; controls below).
* Controls (mouse + keyboard): Play/Pause, WPM slider (100–1200), Rewind (−10 words), Forward (+10), Jump to % via progress bar.
* Settings panel: theme (light/dark/sepia + custom colors), font family (include at least 8 common fonts + dyslexia-friendly), font size, focal letter highlight toggle, punctuation/long-word pause multipliers, TTS toggle + voice selector.
* Progress indicator (% and word index / total).
* Persist all settings in `chrome.storage.sync`.

---

## 5) Content ingestion (implement all five paths)

1. **Selected text**: content script `selection.ts` returns `window.getSelection().toString()`.
2. **Read page**: content script `extractor.ts` clones DOM and runs Readability:

   ```ts
   const article = new Readability(document.cloneNode(true) as Document).parse(); // @mozilla/readability
   const text = (article?.textContent ?? document.body.innerText).trim();
   ```

   Send text to reader via `chrome.runtime.sendMessage`. ([GitHub][2])
3. **Paste text**: reader shows textarea dialog; on Confirm, tokenizes and starts RSVP.
4. **PDF**: `pdf-loader.ts` uses **PDF.js** to `getDocument(fileOrUrl)`, then for each page `getTextContent()`, concatenates items’ `str` in reading order. Show parsing progress. ([mozilla.github.io][3])
5. **EPUB**: `epub-loader.ts` uses **epub.js**: `const book = ePub(fileOrUrl)`; iterate spine/chapter documents to assemble linearized text. ([GitHub][4])

---

## 6) RSVP engine (exact behavior)

Implement as pure functions in `src/reader/rsvp/`:

* **Tokenization (`tokenize.ts`)**: Split on whitespace, preserve punctuation tokens; attach metadata:

  ```ts
  type Token = { text: string; isPunct: boolean; endsSentence: boolean; len: number; };
  ```

  `endsSentence` = regex match on `[.!?…]$`.

* **ORP calculation (`orp.ts`)**:

  * Use an **OpenSpritz/Spray-style** ORP table (MIT-licensed) to pick the pivot index based on word length; clamp within \[0, len-1]. Also expose a function to split into `{pre, pivot, post}` for rendering. ([GitHub][1])
  * Highlight pivot glyph with a dedicated `<span class="pivot">`.

* **Scheduler (`scheduler.ts`)**:

  * Base delay = `60000 / WPM` ms.
  * Apply **multipliers**:

    * `endsSentence ? ×2.0 : 1.0`
    * `trailingComma/semicolon/colon ? ×1.5 : 1.0`
    * `len >= 8 ? ×1.3 : 1.0`
  * Pause/resume updates with `requestAnimationFrame` + `setTimeout(nextDelay)`.

* **Renderer (`renderer.ts`)**:

  * Keep a fixed pivot column (CSS grid or inline-block padding) so the pivot letter remains stationary (Spritz-style).
  * CSS classes for themes, fonts, sizes; `.pivot` has high-contrast color.

* **Controls**:

  * Rewind/Forward adjust current index by ±10 tokens (configurable).
  * Progress = `currentIndex / totalTokens`.
  * When user changes WPM, recompute base delay immediately.

* **TTS sync (optional)**:

  * If enabled, chunk text by sentence; enqueue `SpeechSynthesisUtterance` per sentence; pause/resume TTS in lockstep with visual controls. Use `speechSynthesis.getVoices()` to populate the voice menu. ([developer.mozilla.org][7])

> Background on ORP and RSVP for rationale (not for copying): Spritz/RSVP aligns a word’s **Optimal Recognition Point** and typically highlights it to speed recognition; pauses increase at punctuation and for long words. ([TSW][8])

---

## 7) Storage & settings

* Use `chrome.storage.sync` with a single schema:

  ```ts
  interface Settings {
    wpm: number; theme: "light"|"dark"|"sepia"|"custom";
    colors: { bg: string; fg: string; pivot: string };
    fontFamily: string; fontSizePx: number;
    pauseMultipliers: { sentence: number; comma: number; longWord: number };
    rewindStep: number; forwardStep: number;
    tts: { enabled: boolean; voiceURI?: string; rate: number; pitch: number };
    lastMode: "selection"|"page"|"paste"|"pdf"|"epub";
  }
  ```
* Provide `storage/settings.ts` with `getSettings()`, `saveSettings(patch)`.

---

## 8) Accessibility & i18n

* High contrast themes; ARIA labels on all controls; focus outlines; keyboard-navigable UI.
* Respect `prefers-color-scheme`.
* Handle RTL scripts by detecting `document.dir === 'rtl'` or Unicode ranges; when RTL, flip alignment and keep pivot logic stable.

---

## 9) Performance & reliability requirements (must pass)

* PDF/EPUB parsing shows a determinate progress bar.
* Reader stays smooth at 900+ WPM on 1080p machines.
* Memory: do not retain original DOM snapshots; store only token arrays; release large buffers (revoke Blob URLs).
* If extraction fails, show actionable error with retry/alternative (“Paste text instead”).

---

## 10) Build & run (local only)

* Scripts in `package.json`:

  * `"dev"`: Vite dev with extension reloader.
  * `"build"`: Vite build to `dist/` with MV3 output.
* Output: a **packable** MV3 folder under `dist/`. Document how to “Load unpacked” in Chrome/Edge.

*(No CI/CD or store publishing steps are required.)*

---

## 11) Legal & attributions (place in `README.md`)

* Attribute and link to:

  * **PDF.js (Apache-2.0)** — Mozilla. ([mozilla.github.io][3])
  * **epub.js (Free BSD)** — FuturePress. ([GitHub][4])
  * **Readability.js (MPL-2.0)** — Mozilla. ([GitHub][2])
  * **OpenSpritz/Spray (MIT)** — community implementations. ([GitHub][1])
  * **Web Speech API** — MDN docs reference. ([developer.mozilla.org][5])

---

## 12) Acceptance tests (run manually)

1. **Selected text** on a news site → context menu → reader opens and plays.
2. **Read page** on an article with boilerplate → content is clean (no nav/ads). ([GitHub][2])
3. **Paste text** → works; settings persist after reload.
4. **PDF** (multi-page) → parsed via PDF.js; words in reading order; progress during parse. ([mozilla.github.io][3])
5. **EPUB** (multi-chapter) → parsed via epub.js; correct chapter order. ([GitHub][4])
6. Controls: WPM slider, pause/resume, rewind/forward, progress bar update, punctuation/long-word pauses noticeable.
7. TTS: pick a system voice; audio plays; pause/resume in sync. ([developer.mozilla.org][7])
8. Themes/fonts: switch themes, change font & size; pivot letter highlighted.
9. Keyboard shortcuts (via `commands`) perform actions while reader tab focused.
10. No network calls other than user-opened file URLs; no analytics.

---

## 13) Documentation check-list (in `README.md`)

* Overview, features, screenshots.
* Exact library list with licenses and links.
* Install/build/run (Load unpacked).
* Keyboard shortcuts & settings.
* Known limitations (e.g., complex PDF layouts may yield imperfect text extraction; advise users accordingly). ([Nutrient][9])

---

## 14) Deliverables

* Complete repository per file tree with TypeScript sources.
* Built `dist/` ready for “Load unpacked”.
* `README.md`, `LICENSE`, attributions section.
* No missing TODOs; no placeholders; no unimplemented buttons.

---

### Reference notes (for you, the agent)

* SwiftRead’s public materials confirm support for reading **web text, PDFs, and EPUBs** and invite using selected text or copy-paste. Use these behaviors as parity targets. ([Chrome Web Store][6])

---

**Build it now exactly as specified. Do not deviate from the stack, APIs, or behaviors.**

[1]: https://github.com/jeffp123/spray?utm_source=chatgpt.com "jeffp123/spray: An open-source speed-reading application ..."
[2]: https://github.com/mozilla/readability?utm_source=chatgpt.com "mozilla/readability: A standalone version of the readability lib"
[3]: https://mozilla.github.io/pdf.js/?utm_source=chatgpt.com "PDF.js - Home"
[4]: https://github.com/futurepress/epub.js?utm_source=chatgpt.com "futurepress/epub.js: Enhanced eBooks in the browser."
[5]: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API?utm_source=chatgpt.com "Web Speech API - MDN - Mozilla"
[6]: https://chromewebstore.google.com/detail/swiftread-read-faster-lea/ipikiaejjblmdopojhpejjmbedhlibno?utm_source=chatgpt.com "SwiftRead - read faster, learn more - Chrome Web Store"
[7]: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis?utm_source=chatgpt.com "SpeechSynthesis - Web APIs - MDN - Mozilla"
[8]: https://www.tsw.it/wp-content/uploads/Rapid-serial-visual-presentation-in-reading-The-case-of-Spritz-1.pdf?utm_source=chatgpt.com "Rapid serial visual presentation in reading: The case of Spritz"
[9]: https://www.nutrient.io/blog/how-to-extract-text-from-a-pdf-using-javascript/?utm_source=chatgpt.com "Extract text from PDF files using PDF.js and JavaScript - Nutrient"
