// Small touches on load. The page is complete without them: the headline is already in the
// HTML, and this only replays it as if it were being typed.
import { $, reduceMotion } from './env';

/** Type out the home page headline, once a visit. Does nothing with reduced motion. */
export function typeHeadline(): void {
  const el = $('#type');
  const heading = el?.parentElement;
  if (!el || !heading || reduceMotion()) return;

  try {
    if (sessionStorage.getItem('mb-typed')) return;
    sessionStorage.setItem('mb-typed', '1');
  } catch {
    /* storage may be unavailable; the headline is then typed on every visit to the page */
  }

  const original = el.innerHTML;
  const textNodes: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);
  if (!textNodes.length) return;

  // Each run of text becomes a typed part and a hidden part, so the layout never changes.
  const runs = textNodes.map((node) => {
    const text = node.nodeValue ?? '';
    const typed = document.createElement('span');
    const rest = document.createElement('span');
    rest.style.visibility = 'hidden';
    rest.textContent = text;
    node.replaceWith(typed, rest);
    return { typed, rest, text };
  });
  const total = runs.reduce((sum, run) => sum + run.text.length, 0);
  const caret = document.createElement('span');
  caret.className = 'tcaret';
  runs[0]!.rest.before(caret);
  heading.classList.add('typing');

  const start = performance.now();
  const perChar = 22;
  let finished = false;
  let lastCount = -1;
  const finish = () => {
    if (finished) return;
    finished = true;
    el.innerHTML = original;
    heading.classList.remove('typing');
  };

  const step = () => {
    if (finished) return;
    const count = Math.max(0, Math.floor((performance.now() - start - 300) / perChar));
    if (count !== lastCount) {
      lastCount = count;
      let left = count;
      let at = runs[0]!;
      runs.forEach((run, i) => {
        const take = Math.min(run.text.length, left);
        if (run.typed.textContent?.length !== take) {
          run.typed.textContent = run.text.slice(0, take);
          run.rest.textContent = run.text.slice(take);
        }
        if (take > 0 || i === 0) at = run;
        left -= take;
      });
      if (caret.previousSibling !== at.typed) at.rest.before(caret);
    }
    if (count >= total) finish();
    else requestAnimationFrame(step);
  };
  step();
  // A background tab pauses animation frames; make sure the headline still ends up whole.
  window.setTimeout(finish, 300 + total * perChar + 1500);
}

/** Show "opened <file>" in the status bar for a moment, then the branch name again. */
export function announceFile(): void {
  const message = $('#stMsg');
  const opened = message?.dataset.opened;
  // On a phone the status bar has no room for it, and the file name is already there.
  if (!message || !opened || window.innerWidth < 700) return;
  const branch = message.textContent;
  message.textContent = opened;
  window.setTimeout(() => (message.textContent = branch), 2600);
}
