// The faults that are easy to bring back and hard to see: run against the built site.
import { expect, test } from '@playwright/test';

const pages = [
  '/', '/experience/', '/experience/hargreaves-lansdown/', '/experience/certinia-engineering-team-leader/',
  '/experience/certinia-software-engineer/', '/experience/certinia-associate-software-engineer/',
  '/experience/otb-vendors/', '/skills/', '/about/', '/contact/', '/no-such-page/',
];
const widths = [320, 390, 768, 1180, 1440];

/** Fail on script errors and on anything the content security policy blocks. */
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    const expected = message.text().includes('404');
    if (message.type() === 'error' && !expected) errors.push(message.text());
  });
  return errors;
}

for (const path of pages) {
  test(`${path} loads cleanly and fits every width`, async ({ page }) => {
    const errors = watchErrors(page);
    const elsewhere = [];
    page.on('request', (request) => {
      if (!/^(http:\/\/127\.0\.0\.1|data:)/.test(request.url())) elsewhere.push(request.url());
    });
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const spill = await page.evaluate(() => {
        const bar = document.querySelector('.bar__end').getBoundingClientRect();
        return Math.max(document.documentElement.scrollWidth - innerWidth, bar.right - innerWidth);
      });
      expect(spill, `overflow at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
    expect(elsewhere, 'requests to other sites').toEqual([]);
  });
}

test('an email link is on screen on every page of a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator('.bar a[href^="mailto:"]')).toBeInViewport();
  }
});

test('outline links change the address and move the keyboard to the section', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.locator('.outline a[href="#experience"]').focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#experience$/);
  await page.keyboard.press('Tab');
  await expect(page.locator('#experience ~ ul a').first()).toBeFocused();
});

test('on a phone the keyboard follows the order of the page', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/experience/hargreaves-lansdown/');
  const tops = await page.evaluate(() =>
    [...document.querySelectorAll('main :is(a[href], button, [tabindex="0"])')]
      .filter((el) => el.offsetParent)
      .map((el) => Math.round(el.getBoundingClientRect().top)),
  );
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test('without its script the page falls back to plain HTML', async ({ page }) => {
  await page.route('**/_astro/*.js', (route) => route.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/skills/');
  await expect(page.locator('.tree a').first()).toBeVisible();
  await expect(page.locator('#switch')).toBeHidden();
});

test('the file switcher closes when the keyboard leaves it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('#switch').click();
  await expect(page.locator('#side')).toBeVisible();
  await page.locator('.tree a').last().focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#side')).toBeHidden();
});

test('the model comes to rest, and never moves with reduced motion', async ({ page }) => {
  const picture = () => page.locator('.pane__stage canvas').evaluate((canvas) => canvas.toDataURL());
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForTimeout(7000);
  const rested = await picture();
  await page.waitForTimeout(700);
  expect(await picture()).toBe(rested);

  await page.getByRole('button', { name: 'play the model' }).click();
  await page.waitForTimeout(700);
  expect(await picture()).not.toBe(rested);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/skills/');
  await page.waitForTimeout(600);
  const still = await picture();
  await page.waitForTimeout(600);
  expect(await picture()).toBe(still);
});

test('the terminal answers', async ({ page }) => {
  await page.goto('/contact/');
  const input = page.locator('#termCmd');
  for (const [command, answer] of [
    ['hire', 'Beardmore Development'],
    ['open', 'usage: open'],
    ['nonsense', 'command not found: nonsense'],
  ]) {
    await input.fill(command);
    await input.press('Enter');
    await expect(page.locator('#termOut')).toContainText(answer);
  }
  await input.press('ArrowUp');
  await expect(input).toHaveValue('nonsense');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test('the files are listed and no dead control is shown', async ({ page }) => {
    await page.goto('/skills/');
    await expect(page.locator('.tree a').first()).toBeVisible();
    for (const control of ['#switch', '#theme', '[data-copy]', '.pane__play']) {
      for (const el of await page.locator(control).all()) await expect(el).toBeHidden();
    }
  });
});
