// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { renderWord, computePadding } from '../src/reader/rsvp/renderer';
import { getPivotIndex } from '../src/reader/rsvp/orp';

describe('renderer utilities', () => {
  it('computePadding gives non-negative left', () => {
    const pad = computePadding('pre','i','post');
    expect(pad.left).toBeGreaterThanOrEqual(0);
  });
  it('renderWord inserts pivot span', () => {
    const div = document.createElement('div');
    renderWord(div, 'he','l','lo');
    const pivot = div.querySelector('.pivot');
    expect(pivot?.textContent).toBe('l');
  });
  it('getPivotIndex fallback for long word stays in range', () => {
    const long = 'abcdefghijklmnopqrstuvwxyz';
    const idx = getPivotIndex(long);
    expect(idx).toBeLessThan(long.length);
  });
  it('getPivotIndex empty word is 0', () => {
    expect(getPivotIndex('')).toBe(0);
  });
});
