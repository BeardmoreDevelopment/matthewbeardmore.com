// The parts of the editor that follow the scroll position: the status bar's line and column,
// the highlighted current line, the minimap (which doubles as scroll progress) and the
// thin progress bar used on small screens.
import { $, $$, clamp, onTheme, palette, wake } from './env';

interface LineInfo {
  el: HTMLElement;
  top: number;
  height: number;
  /** Line number within the file. */
  n: number;
  length: number;
  code: boolean;
}

export interface Editor {
  /** Re-measure the lines; call after anything that changes the layout. */
  measure(): void;
  /** Call once per animation frame. */
  frame(): void;
}

export function initEditor(): Editor {
  const root = document.documentElement;
  const file = $('#file');
  const map = $('#map');
  const mapCanvas = $<HTMLCanvasElement>('#mapC');
  const mapView = $('#mapView');
  const mapDone = $('#mapDone');
  const progress = $('#prog');
  const stLn = $('#stLn');
  const stCol = $('#stCol');
  const stPct = $('#stPct');

  let lines: LineInfo[] = [];
  let pageHeight = 1;
  let scrollRange = 1;
  let chromeTop = 78;
  let chromeBottom = 26;
  let sections: { link: HTMLAnchorElement; top: number }[] = [];
  let openSection: HTMLAnchorElement | undefined;
  let asked: { link: HTMLAnchorElement; y: number; until: number } | undefined;
  let current = -1;
  let last = { n: -1, col: -1, pct: -1 };
  let dirty = true;

  function measure(): void {
    if (!file) return;
    const scrollY = window.scrollY;
    chromeTop = ($('.bar')?.offsetHeight ?? 0) + ($('#tabs')?.offsetHeight ?? 0);
    chromeBottom = $('#status')?.offsetHeight ?? 0;
    sections = $$<HTMLAnchorElement>('.outline a').flatMap((link) => {
      const target = document.getElementById(link.hash.slice(1));
      return target ? [{ link, top: target.getBoundingClientRect().top + scrollY }] : [];
    });
    lines = $$('.l', file).map((el, i) => {
      const rect = el.getBoundingClientRect();
      return {
        el,
        top: rect.top + scrollY,
        height: rect.height,
        n: i + 1,
        length: (el.textContent ?? '').length,
        code: el.parentElement?.nodeName === 'PRE',
      };
    });
    lines.sort((a, b) => a.top - b.top);
    current = -1;
    for (const line of lines) line.el.classList.remove('cur');
    pageHeight = root.scrollHeight;
    scrollRange = Math.max(1, pageHeight - window.innerHeight);
    drawMap();
    dirty = true;
    wake();
  }

  /** The minimap: every line of the file as thin bars in its syntax colours. */
  function drawMap(): void {
    if (!map || !mapCanvas || !mapView || !map.offsetWidth || !lines.length) return;
    const width = map.clientWidth;
    const height = map.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mapCanvas.width = Math.round(width * dpr);
    mapCanvas.height = Math.round(height * dpr);
    const ctx = mapCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Short files are drawn at a fixed scale rather than stretched to fill the strip.
    const scale = Math.min(height / pageHeight, 0.16);
    const left = 8;
    const maxWidth = width - 14;
    const charWidth = 0.92;
    const fg2 = palette['fg-2'] ?? '#888';
    const tokenColour: Record<string, string | undefined> = {
      c: palette.cm, s: palette.st, st: palette.st, a: palette.an, n: palette.nu,
      k: palette.kw, t: palette.ty, f: palette.fg, p: palette['fg-3'],
    };

    for (const line of lines) {
      if (!line.length) continue;
      const y = line.top * scale;
      const h = Math.max(1, line.height * scale);
      const classes = line.el.classList;
      if (line.code) {
        let x = left;
        for (const node of Array.from(line.el.childNodes)) {
          if (x >= width - 4) break;
          let text = node.textContent ?? '';
          if (node instanceof Element) {
            ctx.fillStyle = tokenColour[node.className] ?? fg2;
          } else {
            const trimmed = text.replace(/^\s+/, '');
            x += (text.length - trimmed.length) * charWidth;
            text = trimmed;
            ctx.fillStyle = fg2;
          }
          const w = Math.min(text.length * charWidth, width - 4 - x);
          if (w > 0) {
            ctx.globalAlpha = 0.8;
            ctx.fillRect(x, y, w, Math.max(1, h - 0.6));
          }
          x += text.length * charWidth;
        }
      } else {
        const big = classes.contains('hero') || classes.contains('title') || classes.contains('emp');
        ctx.fillStyle = (big ? palette.kw : classes.contains('kick') || classes.contains('mono') ? palette.ty : fg2) ?? fg2;
        ctx.globalAlpha = big ? 0.95 : 0.5;
        const rows = Math.max(1, Math.round(h / (big ? 3 : 2)));
        const perRow = Math.ceil(line.length / rows);
        let remaining = line.length;
        for (let r = 0; r < rows && remaining > 0; r++) {
          const fraction = clamp(Math.min(remaining, perRow) / Math.max(perRow, 46), 0.12, 1);
          ctx.fillRect(left + (big ? 0 : 4), y + r * (h / rows), maxWidth * fraction * (big ? 0.8 : 1), big ? 1.6 : 1);
          remaining -= perRow;
        }
      }
    }
    ctx.globalAlpha = 1;
    map.dataset.scale = String(scale);
    mapView.style.height = `${Math.max(14, window.innerHeight * scale)}px`;
  }

  function update(): void {
    if (!lines.length) return;
    const y = window.scrollY;
    const p = clamp(y / scrollRange, 0, 1);
    // The "cursor" sits a little below the top of the view; only near the very end does it
    // slide down, so the last lines of the file can become current too.
    const near = clamp(1 - (scrollRange - y) / window.innerHeight, 0, 1);
    const probe = y + chromeTop + (window.innerHeight - chromeTop - chromeBottom) * (0.16 + 0.76 * near * near);

    let lo = 0;
    let hi = lines.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lines[mid]!.top <= probe) lo = mid;
      else hi = mid - 1;
    }
    const line = lines[lo]!;
    if (lo !== current) {
      lines[current]?.el.classList.remove('cur');
      line.el.classList.add('cur');
      current = lo;
    }
    // Mark the section being read in the outline. One that was just asked for stays marked until
    // the reader scrolls on: the last sections of a short file never reach the reading line.
    const reading = y + chromeTop + (window.innerHeight - chromeTop - chromeBottom) * 0.16;
    if (asked && Math.abs(y - asked.y) > 4 && performance.now() > asked.until) asked = undefined;
    if (asked) asked.y = y;
    const section = asked?.link ?? sections.filter((item) => item.top <= reading).pop()?.link;
    if (section !== openSection) {
      openSection?.removeAttribute('aria-current');
      section?.setAttribute('aria-current', 'true');
      openSection = section;
    }
    const col = 1 + Math.floor(clamp((probe - line.top) / Math.max(1, line.height), 0, 0.999) * Math.max(1, line.length));
    const pct = Math.round(p * 100);
    if (stLn && line.n !== last.n) stLn.textContent = String(line.n);
    if (stCol && col !== last.col) stCol.textContent = String(col);
    if (stPct && pct !== last.pct) stPct.textContent = String(pct);
    last = { n: line.n, col, pct };

    if (progress) progress.style.transform = `scaleX(${p.toFixed(4)})`;
    if (map && mapView && mapDone && map.offsetWidth) {
      const scale = Number(map.dataset.scale) || 0;
      mapView.style.transform = `translateY(${(y * scale).toFixed(1)}px)`;
      mapDone.style.transform = `scaleY(${p.toFixed(4)})`;
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      dirty = true;
      wake();
    },
    { passive: true },
  );

  for (const link of $$<HTMLAnchorElement>('.outline a')) {
    link.addEventListener('click', () => {
      asked = { link, y: window.scrollY, until: performance.now() + 1200 };
      dirty = true;
      wake();
    });
  }

  // Click or drag on the minimap to move through the file.
  if (map) {
    let dragging = false;
    const seek = (event: PointerEvent) => {
      const scale = Number(map.dataset.scale) || 1;
      const rect = map.getBoundingClientRect();
      window.scrollTo({ top: (event.clientY - rect.top) / scale - window.innerHeight / 2, behavior: 'instant' });
    };
    map.addEventListener('pointerdown', (event) => {
      dragging = true;
      map.setPointerCapture(event.pointerId);
      seek(event);
    });
    map.addEventListener('pointermove', (event) => dragging && seek(event));
    map.addEventListener('pointerup', () => (dragging = false));
    map.addEventListener('pointercancel', () => (dragging = false));
  }

  onTheme(drawMap);

  return {
    measure,
    frame() {
      if (!dirty) return;
      dirty = false;
      update();
    },
  };
}
