export function renderWord(container: HTMLElement, pre: string, pivot: string, post: string) {
  container.innerHTML = '';
  const span = document.createElement('span');
  span.className = 'rsvp-word';
  const preEl = document.createElement('span'); preEl.textContent = pre;
  const pivotEl = document.createElement('span'); pivotEl.textContent = pivot; pivotEl.className = 'pivot';
  const postEl = document.createElement('span'); postEl.textContent = post;
  span.append(preEl, pivotEl, postEl);
  container.append(span);
}

// Utility to compute padding so pivot stays near center column (approx algorithm)
export function computePadding(pre: string, pivot: string, post: string): { left: number; right: number } {
  const targetPivotCol = 8; // arbitrary pivot column
  const left = Math.max(0, targetPivotCol - pre.length - 1);
  return { left, right: 0 };
}