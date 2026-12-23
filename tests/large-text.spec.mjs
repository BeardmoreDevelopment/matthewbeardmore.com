// The browser's own font-size setting at "Very large" (24px instead of 16px).
import { expect, test } from '@playwright/test';

test.use({
  launchOptions: {
    args: ['--blink-settings=defaultFontSize=24'],
    ...(process.env.CHROMIUM_PATH && { executablePath: process.env.CHROMIUM_PATH }),
  },
});

test('nothing in the title bar overlaps or leaves the screen', async ({ page }) => {
  await page.goto('/experience/certinia-software-engineer/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('24px');
  for (const width of [390, 768, 1180, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const problems = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.bar__mark, .switch, .bar__crumb, .theme, .bar .btn')]
        .filter((el) => el.getClientRects().length)
        .map((el) => el.getBoundingClientRect());
      const overlaps = boxes.slice(1).filter((box, i) => box.left < boxes[i].right - 1).length;
      return { overlaps, spill: Math.max(boxes.at(-1).right - innerWidth, document.documentElement.scrollWidth - innerWidth, 0) };
    });
    expect(problems, `at ${width}px`).toEqual({ overlaps: 0, spill: 0 });
  }
});
