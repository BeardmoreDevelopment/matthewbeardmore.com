// Entry point for the client scripts. The pages are complete without any of this: it adds the
// live parts of the editor (status bar, minimap, theme switch), the ASCII models and the terminal.
import { initFigures } from './ascii/figures';
import { initChrome } from './chrome';
import { initEditor } from './editor';
import { $, $$, onWake } from './env';
import { announceFile, typeHeadline } from './flourish';
import { initTerminal } from './terminal';

initChrome();
const editor = initEditor();
const figures = initFigures();
initTerminal();

function relayout(): void {
  figures.relayout();
  editor.measure();
  // Code blocks that scroll sideways need to be reachable by keyboard.
  for (const block of $$('.code')) {
    if (block.scrollWidth > block.clientWidth + 2) block.setAttribute('tabindex', '0');
    else block.removeAttribute('tabindex');
  }
}

let lastWidth = window.innerWidth;
let lastHeight = window.innerHeight;
let resizeTimer = 0;
window.addEventListener('resize', () => {
  const width = window.innerWidth, height = window.innerHeight;
  // A phone's address bar showing or hiding changes the height a little; that is not a relayout.
  if (width === lastWidth && Math.abs(height - lastHeight) < 120) return;
  lastWidth = width;
  lastHeight = height;
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(relayout, 120);
});

// Moving to a sharper or softer screen changes no sizes, but everything drawn needs redoing.
function watchSharpness(): void {
  window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
    'change',
    () => {
      relayout();
      watchSharpness();
    },
    { once: true },
  );
}
watchSharpness();

// Anything else that changes the height of the file (fonts arriving, terminal output).
const main = $('#main');
if (main && 'ResizeObserver' in window) {
  let seen = 0;
  let timer = 0;
  new ResizeObserver(() => {
    const height = document.documentElement.scrollHeight;
    if (Math.abs(height - seen) < 2) return;
    seen = height;
    window.clearTimeout(timer);
    timer = window.setTimeout(editor.measure, 160);
  }).observe(main);
}

// One animation loop for everything. The models are drawn at a reduced rate, and the loop stops
// once the models are at rest and the page is still. Scrolling, hovering a model, a resize or a
// change of theme starts it again (see `wake` in env.ts).
const frameGap = () => (window.innerWidth < 700 ? 50 : 33);
let lastFigures = 0;
let running = false;
function tick(now: number): void {
  editor.frame();
  let busy = true;
  if (now - lastFigures >= frameGap()) {
    busy = figures.frame(now);
    lastFigures = now;
  }
  if (busy) requestAnimationFrame(tick);
  else running = false;
}
onWake(() => {
  if (running) return;
  running = true;
  requestAnimationFrame(tick);
});

relayout();
document.fonts?.ready.then(relayout);
typeHeadline();
announceFile();
