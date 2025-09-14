import { describe, it, expect, vi } from 'vitest';
import { schedulePlayer } from '../src/reader/rsvp/scheduler';
import type { Token } from '../src/reader/rsvp/tokenize';

function makeTokens(words: string[]): Token[] { return words.map(w=>({ text:w, isPunct:false, endsSentence: /[.!?…]/.test(w), len:w.length })); }

describe('scheduler', () => {
  it('applies base delay and multipliers', () => {
    vi.useFakeTimers();
    const tokens = makeTokens(['Hello', 'world,', 'again.']);
    let idx = 0;
    const delays: number[] = [];
    const ctrl = schedulePlayer({
      getTokens: () => tokens,
      getIndex: () => idx,
      setIndex: (i:number) => { idx = i; },
      getWPM: () => 600,
      getMultipliers: () => ({ sentence:2, comma:1.5, longWord:1.3 })
    });
    // Spy on setTimeout
  const realSetTimeout = globalThis.setTimeout;
  // @ts-ignore override for capturing
  // @ts-ignore
  globalThis.setTimeout = ((fn: Function, d: number) => { delays.push(d); return realSetTimeout(fn, d); }) as any;
    ctrl.play();
    vi.runAllTimers();
    expect(delays.length).toBeGreaterThan(0);
    // base 60000/600=100ms, comma multiplier 1.5 ~150, sentence 2 ~200
    expect(delays.some(d=> Math.abs(d-150)<20)).toBe(true);
    expect(delays.some(d=> Math.abs(d-200)<30)).toBe(true);
  vi.useRealTimers();
  globalThis.setTimeout = realSetTimeout; // restore
  });
});
