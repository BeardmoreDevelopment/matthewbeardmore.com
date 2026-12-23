// The CV download has to say what the site says.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const squash = (text) => text.normalize('NFKC').replace(/[\s•]+/g, '');

test('the PDF is up to date with the CV page and fits two pages', async ({ page }) => {
  await page.goto('/cv/');
  await page.emulateMedia({ media: 'print' });
  const expected = squash(await page.locator('main').innerText());
  const file = new Uint8Array(readFileSync(new URL('../dist/Matthew-Beardmore-CV.pdf', import.meta.url)));
  const pdf = await getDocument({ data: file, verbosity: 0 }).promise;
  expect(pdf.numPages).toBeLessThanOrEqual(2);
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    text += (await (await pdf.getPage(i)).getTextContent()).items.map((item) => item.str ?? '').join('');
  }
  expect(squash(text), 'out of date: run "npm run cv"').toBe(expected);
});

test('the download is offered on the home and contact pages', async ({ page }) => {
  for (const path of ['/', '/contact/']) {
    await page.goto(path);
    await expect(page.getByRole('link', { name: 'Download CV (PDF)' }).first()).toBeVisible();
  }
});
