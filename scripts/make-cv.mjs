// Prints the /cv/ page of the built site to the PDF that the site offers for download.
// Run it with `npm run cv` after changing roles.ts, skills.ts or the profile in site.ts.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = 4397;
const server = spawn(process.execPath, ['tests/serve.mjs', String(port)], { cwd: root, stdio: 'inherit' });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/cv/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `${root}public/Matthew-Beardmore-CV.pdf`, preferCSSPageSize: true, tagged: true, printBackground: true });
  console.log('make-cv: wrote public/Matthew-Beardmore-CV.pdf. Build again to publish it.');
} finally {
  await browser.close();
  server.kill();
}
