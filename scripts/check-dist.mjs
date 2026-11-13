// Fails the build if anything in dist/ contains a banned string.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
// Case-sensitive whole words, plus a digit run from the phone number.
const banned = /\b(?:REDACTED|REDACTED|REDACTED|REDACTED|REDACTED)\b|REDACTED/g;

let failed = false;
for (const entry of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  const hits = readFileSync(file, 'latin1').match(banned);
  if (hits) {
    failed = true;
    console.error(`check-dist: ${file} contains: ${[...new Set(hits)].join(', ')}`);
  }
}

if (failed) process.exit(1);
console.log('check-dist: no banned strings in dist/');
