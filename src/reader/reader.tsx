import React, { useEffect, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { tokenize, Token } from './rsvp/tokenize';
import { splitORP } from './rsvp/orp';
import { useRsvpPlayer } from './hooks/useRsvpPlayer';
import { Controls } from './components/Controls';
import { Progress } from './components/Progress';
import { ThemePicker } from './components/ThemePicker';
import { VoicePicker } from './components/VoicePicker';
import { getSettings, saveSettings } from '../storage/settings';
import './reader.css';

const ReaderApp: React.FC = () => {
  const [rawText, setRawText] = useState<string>('Paste or load text to begin.');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [index, setIndex] = useState(0);
  const [wpm, setWpm] = useState(400);
  const [playing, setPlaying] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const utterQueueRef = useRef<SpeechSynthesisUtterance[] | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(null);
  const [rtl, setRtl] = useState(false);
  const controllerRef = useRef<ReturnType<typeof useRsvpPlayer> | null>(null);

  useEffect(() => { (async () => { const s = await getSettings(); setSettings(s); setWpm(s.wpm); setTtsEnabled(s.tts.enabled); })(); }, []);

  // ingest pending file (PDF/EPUB) saved by popup (dynamic imports for code-splitting)
  useEffect(() => {
    chrome.storage.local.get(['pendingFile'], async (res) => {
      const pf = res.pendingFile as { kind: 'pdf'|'epub'; name: string; data: string } | undefined;
      if (!pf) return;
      try {
        setLoadingProgress(0);
        const blob = await (await fetch(pf.data)).blob();
        if (pf.kind === 'pdf') {
          const { extractPdfText } = await import('../pdf/pdf-loader');
          const text = await extractPdfText(new File([blob], pf.name), (p)=> setLoadingProgress(p));
          setRawText(text); saveSettings({ lastMode: 'pdf'});
        } else {
          const { extractEpubText } = await import('../epub/epub-loader');
          const text = await extractEpubText(new File([blob], pf.name), (p)=> setLoadingProgress(p));
          setRawText(text); saveSettings({ lastMode: 'epub'});
        }
      } catch (e) {
        console.error('File ingestion failed', e);
      } finally {
        setLoadingProgress(null);
        chrome.storage.local.remove('pendingFile');
      }
    });
  }, []);

  // listen for incoming text from selection/page loaders
  useEffect(() => {
    const handler = (msg: any) => {
      if (msg?.type === 'READSWIFT_SELECTION_CONTENT') { setRawText(msg.payload.text); saveSettings({ lastMode: 'selection'}); }
      if (msg?.type === 'READSWIFT_PAGE_CONTENT') { setRawText(msg.payload.text); saveSettings({ lastMode: 'page'}); }
      if (msg?.type === 'READSWIFT_COMMAND') {
        switch(msg.command) {
          case 'toggle-play-pause': playing ? pause() : play(); break;
          case 'rewind': rewind(); break;
          case 'forward': forward(); break;
          case 'speed-up': setWpm(w => Math.min(1200, w + 25)); break;
          case 'speed-down': setWpm(w => Math.max(100, w - 25)); break;
        }
      }
    };
    chrome.runtime.onMessage.addListener(handler);
    return () => chrome.runtime.onMessage.removeListener(handler);
  }, [playing]);
  useEffect(() => { setTokens(tokenize(rawText)); setIndex(0); }, [rawText]);

  const ensureController = useRsvpPlayer({
    getIndex: () => index,
    setIndex: (i: number) => setIndex(i),
    getTokens: () => tokens,
    getWPM: () => wpm,
    getMultipliers: () => settings?.pauseMultipliers || { sentence:2.0, comma:1.5, longWord:1.3 }
  });

  const play = () => { ensureController().play(); setPlaying(true); if (ttsEnabled) speechSynthesis.resume(); };
  const pause = () => { ensureController().pause(); setPlaying(false); if (ttsEnabled) speechSynthesis.pause(); };
  const rewind = () => setIndex(i => Math.max(0, i - (settings?.rewindStep || 10)));
  const forward = () => setIndex(i => Math.min(tokens.length - 1, i + (settings?.forwardStep || 10)));

  const current = tokens[index];
  const display = current ? splitORP(current.text) : null;

  // detect RTL for alignment
  useEffect(() => {
    const sample = rawText.slice(0, 400);
    const rtlChars = (sample.match(/[\u0590-\u08FF]/g) || []).length;
    setRtl(rtlChars > sample.length * 0.25);
  }, [rawText]);

  // build TTS queue per sentence
  useEffect(() => {
    if (!ttsEnabled || !rawText) { utterQueueRef.current = null; return; }
    const sentences = rawText.match(/[^.!?…]+[.!?…]?/g) || [rawText];
    utterQueueRef.current = sentences.map(s => new SpeechSynthesisUtterance(s.trim()));
  }, [ttsEnabled, rawText]);

  // keyboard shortcuts inside reader tab
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.altKey) return; // global handled by commands
      if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); }
      else if (e.code === 'ArrowRight') { forward(); }
      else if (e.code === 'ArrowLeft') { rewind(); }
      else if (e.code === 'ArrowUp') { setWpm(w => Math.min(1200, w + 25)); }
      else if (e.code === 'ArrowDown') { setWpm(w => Math.max(100, w - 25)); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [playing]);

  // persist wpm when changed (debounced simple)
  useEffect(() => { if (settings) saveSettings({ wpm }); }, [wpm]);

  const themeClass = settings?.theme || 'light';
  const customStyle = settings?.theme === 'custom' ? { background: settings.colors.bg, color: settings.colors.fg, '--pivot-color': settings.colors.pivot } as any : {};
  return (
    <div className={`reader-container ${themeClass} ${rtl? 'rtl':''}`} style={{fontFamily: settings?.fontFamily, fontSize: settings?.fontSizePx, ...customStyle}}>
      <div className="rsvp-line" aria-live="polite">
        {display && (
          <span className="rsvp-word">
            <span>{display.pre}</span>
            <span className="pivot">{display.pivot}</span>
            <span>{display.post}</span>
          </span>
        )}
  {loadingProgress !== null && <div style={{fontSize:14}}>Loading {(loadingProgress*100).toFixed(0)}%</div>}
      </div>
      <Controls playing={playing} onPlay={play} onPause={pause} onRewind={rewind} onForward={forward} wpm={wpm} onWpm={setWpm} progress={tokens.length? index / tokens.length:0} />
      <Progress index={index} total={tokens.length} onSeek={(i)=> setIndex(Math.min(tokens.length-1, Math.max(0,i)))} />
      {settings && <ThemePicker settings={settings} onChange={(p)=> { const next = { ...settings, ...p }; setSettings(next); saveSettings(p as any); }} />}
  <VoicePicker enabled={ttsEnabled} voiceURI={settings?.tts.voiceURI} onToggle={(en)=> { setTtsEnabled(en); saveSettings({ tts: { ...settings.tts, enabled: en }}); if (!en) { speechSynthesis.cancel(); } }} onVoice={(uri)=> saveSettings({ tts: { ...settings.tts, voiceURI: uri }}) } />
      <details>
        <summary>Input / Paste</summary>
  <textarea style={{width:'100%',height:'140px'}} value={rawText} onChange={e=>{ setRawText(e.target.value); saveSettings({ lastMode: 'paste'}); utterQueueRef.current=null; }} />
      </details>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(<ReaderApp />);
