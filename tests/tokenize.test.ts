import { describe, it, expect } from 'vitest';
import { tokenize } from '../src/reader/rsvp/tokenize';

describe('tokenize', () => {
  it('splits basic words', () => {
    const t = tokenize('Hello world');
    expect(t.map(x=>x.text)).toEqual(['Hello','world']);
  });
  it('handles punctuation separation', () => {
    const t = tokenize('Wow, that.');
    expect(t.map(x=>x.text)).toEqual(['Wow',',','that','.']);
    expect(t.find(x=>x.text===',')?.isPunct).toBe(true);
    expect(t.find(x=>x.text==='.')?.endsSentence).toBe(true);
  });
  it('handles ellipsis and emoji and numbers', () => {
    const t = tokenize('Wait… 123 🚀');
    expect(t.map(x=>x.text)).toEqual(['Wait','…','123','🚀']);
  });
  it('normalizes multiple spaces and NBSP', () => {
    const t = tokenize('A\u00A0  B');
    expect(t.length).toBe(2);
  });
});
