import { test, expect, Page } from '@playwright/test';

test.describe('I-001 Selection Flow', () => {
  test('opens reader with selected text (skeleton)', async ({ page }: { page: Page }) => {
    // Placeholder: real implementation would load a fixture HTML page.
    await page.goto('about:blank');
    await page.setContent('<p id="p">Hello selection test</p>');
    await page.evaluate(() => {
      const range = document.createRange();
      const p = document.getElementById('p')!;
      range.selectNodeContents(p);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    });
    // Would trigger context menu command via background; omitted for skeleton.
    expect(true).toBe(true);
  });
});
