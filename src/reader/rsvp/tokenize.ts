export interface Token { text: string; isPunct: boolean; endsSentence: boolean; len: number; }

// Punctuation characters considered standalone; we will split them out if attached.
const punctChars = "-–—,:;()\"'“”‘’.!?…"; // include sentence-ending punctuation
const sentenceEndRegex = /[.!?…]/;

export function tokenize(input: string): Token[] {
  if (!input) return [];
  // Normalize non-breaking spaces
  const norm = input.replace(/\u00A0/g, ' ').trim();
  const rough = norm.split(/\s+/).filter(Boolean);
  const tokens: Token[] = [];
  for (const raw of rough) {
    // Split leading/trailing punctuation so pauses can apply correctly.
    let word = raw;
    // Leading punctuation cluster
    while (word.length > 1 && punctChars.includes(word[0])) {
      const p = word[0];
      tokens.push(makeToken(p));
      word = word.slice(1);
    }
    // Trailing punctuation cluster (iterate until stable)
    let trailing: string[] = [];
  while (word.length > 1 && punctChars.includes(word[word.length - 1])) {
      trailing.unshift(word[word.length - 1]);
      word = word.slice(0, -1);
    }
    if (word) tokens.push(makeToken(word));
    for (const t of trailing) tokens.push(makeToken(t));
  }
  return tokens;
}

function makeToken(text: string): Token {
  const isPunct = text.length === 1 && (punctChars.includes(text) || sentenceEndRegex.test(text));
  const endsSentence = isPunct && sentenceEndRegex.test(text);
  return { text, isPunct, endsSentence, len: text.length };
}
