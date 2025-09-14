import { Token } from './tokenize';

export interface PlayerConfig {
  getTokens: () => Token[];
  getIndex: () => number;
  setIndex: (i: number) => void;
  getWPM: () => number;
  getMultipliers?: () => { sentence: number; comma: number; longWord: number };
  isLongWord?: (t: Token) => boolean;
}

export interface PlayerController {
  play(): void;
  pause(): void;
  isPlaying(): boolean;
  updateConfig(partial: Partial<PlayerConfig>): void;
}

export function schedulePlayer(cfg: PlayerConfig): PlayerController {
  let playing = false;
  let timer: any = null;

  function baseDelay(): number {
    const wpm = cfg.getWPM();
    return 60000 / Math.max(50, wpm);
  }

  function nextDelayFor(token: Token): number {
    let d = baseDelay();
    const m = cfg.getMultipliers?.() || { sentence: 2.0, comma: 1.5, longWord: 1.3 };
    if (token.endsSentence) d *= m.sentence;
    else if (/[,;:]$/.test(token.text)) d *= m.comma;
    const isLong = cfg.isLongWord ? cfg.isLongWord(token) : token.len >= 8;
    if (isLong) d *= m.longWord;
    return d;
  }

  function step() {
    if (!playing) return;
    const tokens = cfg.getTokens();
    const idx = cfg.getIndex();
    if (idx >= tokens.length - 1) { playing = false; return; }
    const next = idx + 1;
    cfg.setIndex(next);
    const token = tokens[next];
    const delay = nextDelayFor(token);
  const raf = (typeof requestAnimationFrame !== 'undefined') ? requestAnimationFrame : (cb:FrameRequestCallback)=> { setTimeout(()=>cb(performance.now()),0); return 0; };
  timer = setTimeout(() => raf(step), delay);
  }

  function play() {
    if (playing) return;
    playing = true;
    step();
  }
  function pause() {
    playing = false;
    if (timer) clearTimeout(timer);
  }
  function isPlaying() { return playing; }
  function updateConfig(partial: Partial<PlayerConfig>) {
    cfg = { ...cfg, ...partial } as PlayerConfig; // merge
  }

  return { play, pause, isPlaying, updateConfig };
}
