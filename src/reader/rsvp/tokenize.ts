export interface Token { text: string; isPunct: boolean; endsSentence: boolean; len: number; }

const punctRegex = /[\-–—,:;()"'“”‘’]/;
const sentenceEndRegex = /[.!?…]$/;

export function tokenize(input: string): Token[] {
  if (!input) return [];
  return input.split(/\s+/).filter(Boolean).map(w => {
    const isPunct = punctRegex.test(w);
    const endsSentence = sentenceEndRegex.test(w);
    return { text: w, isPunct, endsSentence, len: w.length };
  });
}
