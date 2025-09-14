// Basic ORP logic inspired by open-source OpenSpritz/Spray style tables.

export interface ORPSplit { pre: string; pivot: string; post: string; }

// Table similar to Spritz mapping word length to pivot index (1-based originally) simplified.
const orpTable: Record<number, number> = {
  1:0,2:0,3:1,4:1,5:1,6:2,7:2,8:2,9:2,10:3,11:3,12:3
};

export function getPivotIndex(word: string): number {
  const len = word.length;
  if (len === 0) return 0;
  const mapped = orpTable[len] ?? 4; // fallback
  return Math.min(mapped, len - 1);
}

export function splitORP(word: string): ORPSplit {
  const i = getPivotIndex(word);
  return { pre: word.slice(0,i), pivot: word[i] ?? '', post: word.slice(i+1) };
}
