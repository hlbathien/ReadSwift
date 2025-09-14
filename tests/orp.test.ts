import { describe, it, expect } from 'vitest';
import { getPivotIndex, splitORP } from '../src/reader/rsvp/orp';

describe('orp', () => {
  it('pivot index clamps', () => {
    expect(getPivotIndex('a')).toBeLessThan(1);
    expect(getPivotIndex('extraordinary')).toBeLessThan('extraordinary'.length);
  });
  it('splitORP splits correctly', () => {
    const { pre, pivot, post } = splitORP('hello');
    expect(pre + pivot + post).toBe('hello');
  });
  it('very long word fallback pivot not out of range', () => {
    const w = 'pneumonoultramicroscopicsilicovolcanoconiosis';
    const i = getPivotIndex(w);
    expect(i).toBeLessThan(w.length);
  });
});
