// Turns each preview pane's canvas into an ASCII figure: sizes the character grid to the
// stage, asks the page's model (models.ts) to draw into it, then paints the grid with glyphs
// from a pre-rendered atlas. Also handles hover and drag to turn the model.
import { $, $$, clamp, onTheme, palette, reduceMotion } from '../env';
import { models, type Model, type View } from './models';
import { EMPTY, R, begin, placeLabels } from './raster';

const RAMP = ' .:;=+<{[*#%@';
const COLOURS = ['fg-3', 'fg', 'kw', 'ty', 'st', 'nu'];
const SHADES = [0.5, 0.74, 1];
const MONO = '"Victor Mono", "Cascadia Code", Menlo, Consolas, monospace';
// Used to fill the clouds when the open file has little code of its own.
const FALLBACK_TEXTURE =
  'publicwithsharingclassDeveloper{@AuraEnabledpublicstaticList<Role>roles(){returnnewRoleSelector().all();}}//Controller>Service>Selector';

interface Figure {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D | null;
  model: Model;
  view: View;
  texture: string;
  W: number;
  H: number;
  size: string;
  buffers: { d: Float32Array; l: Float32Array; c: Uint8Array; k: Uint8Array };
  visible: boolean;
  dirty: boolean;
  born: number;
  targetYaw: number;
  targetPitch: number;
  drag: { x: number; y: number; yaw: number; pitch: number; active: boolean } | null;
}

export interface Figures {
  /** Draw whichever figures are on screen. `t` is seconds since load. */
  frame(t: number, now: number): void;
  /** Rebuild everything that depends on size, fonts or colours. */
  relayout(): void;
}

export function initFigures(): Figures {
  let atlas: HTMLCanvasElement | null = null;
  let atlasKey = '';
  let glyphW = 6, glyphH = 12, dpr = 1;
  let labelFont = '';

  const figures: Figure[] = [];
  for (const el of $$('.pane')) {
    const stage = $('.pane__stage', el);
    const canvas = $<HTMLCanvasElement>('canvas', el);
    const model = models[el.dataset.model ?? ''];
    if (!stage || !canvas || !model) continue;
    let texture = $$('#file .code pre')
      .map((pre) => pre.textContent ?? '')
      .join('')
      .replace(/[^\x21-\x7e]+/g, '');
    if (texture.length < 240) texture += FALLBACK_TEXTURE;
    const empty = { d: new Float32Array(0), l: new Float32Array(0), c: new Uint8Array(0), k: new Uint8Array(0) };
    figures.push({
      stage, canvas, ctx: null, model, texture,
      view: { yaw: 0, pitch: 0, labels: (el.dataset.labels ?? '').split('|').filter(Boolean), role: el.dataset.role },
      W: 0, H: 0, size: '', buffers: empty, visible: false, dirty: true, born: 0, targetYaw: 0, targetPitch: 0, drag: null,
    });
  }

  /** Every printable character in each colour and shade, drawn once so frames are just blits. */
  function buildAtlas(force = false): void {
    const small = window.innerWidth < 700;
    const fontSize = small ? 8 : 9;
    const labelSize = small ? 10.5 : 11.5;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const key = [ratio, fontSize, palette.fg, palette.kw, palette.bg].join('|');
    if (!force && key === atlasKey && atlas) return;
    atlasKey = key;
    dpr = ratio;
    const canvas = atlas ?? document.createElement('canvas');
    let ctx = canvas.getContext('2d');
    if (!ctx) return;
    const font = `700 ${fontSize * dpr}px ${MONO}`;
    labelFont = `700 ${labelSize * dpr}px ${MONO}`;
    ctx.font = labelFont;
    R.labelW = ctx.measureText('MMMMMMMMMM').width / 10 / dpr;
    ctx.font = font;
    glyphW = Math.max(3, Math.round(ctx.measureText('M').width));
    glyphH = Math.round(fontSize * 1.18 * dpr);
    R.cellW = glyphW / dpr;
    R.cellH = glyphH / dpr;
    canvas.width = glyphW * 95;
    canvas.height = glyphH * COLOURS.length * 3;
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    COLOURS.forEach((token, ci) => {
      for (let s = 0; s < 3; s++) {
        ctx.fillStyle = palette[token] ?? '#888';
        ctx.globalAlpha = SHADES[s]!;
        const y = (ci * 3 + s) * glyphH + glyphH / 2 + dpr * 0.5;
        for (let ch = 33; ch < 127; ch++) ctx.fillText(String.fromCharCode(ch), (ch - 32) * glyphW + glyphW / 2, y);
      }
    });
    atlas = canvas;
    for (const fig of figures) {
      fig.size = '';
      fig.dirty = true;
    }
  }

  function size(fig: Figure): boolean {
    const width = fig.stage.clientWidth, height = fig.stage.clientHeight;
    if (!width || !height) return false;
    const key = `${width}x${height}@${glyphW}x${glyphH}`;
    if (fig.size === key) return true;
    fig.size = key;
    fig.W = Math.max(8, Math.floor(((width - 4) * dpr) / glyphW));
    fig.H = Math.max(6, Math.floor(((height - 4) * dpr) / glyphH));
    fig.canvas.width = fig.W * glyphW;
    fig.canvas.height = fig.H * glyphH;
    fig.canvas.style.width = `${(fig.W * glyphW) / dpr}px`;
    fig.canvas.style.height = `${(fig.H * glyphH) / dpr}px`;
    fig.ctx = fig.canvas.getContext('2d');
    const cells = fig.W * fig.H;
    fig.buffers = { d: new Float32Array(cells), l: new Float32Array(cells), c: new Uint8Array(cells), k: new Uint8Array(cells) };
    fig.dirty = true;
    return true;
  }

  function render(fig: Figure, t: number, now: number): void {
    if (!atlas || !size(fig) || !fig.ctx) return;
    const { W, H, ctx, texture } = fig;
    const { d: depth, l: lum, c: colour, k: glyph } = fig.buffers;
    begin(fig.buffers, W, H);
    fig.view.yaw += (fig.targetYaw - fig.view.yaw) * 0.12;
    fig.view.pitch += (fig.targetPitch - fig.view.pitch) * 0.12;
    fig.model(t, fig.view);
    const labels = placeLabels();

    // On first show the figure is revealed by a scan line with a little noise at its edge.
    if (!fig.born) fig.born = now;
    const reveal = reduceMotion ? 2 : (now - fig.born) / 1300;
    const scan = reveal * (H + 6);
    const seed = Math.floor(now / 70);
    const top = RAMP.length - 1;
    ctx.clearRect(0, 0, fig.canvas.width, fig.canvas.height);
    for (let j = 0; j < H; j++) {
      if (j > scan) break;
      const noisy = reveal < 1.2 && j > scan - 4;
      for (let i = 0; i < W; i++) {
        const index = j * W + i;
        if (depth[index]! >= EMPTY) continue;
        let ch = glyph[index]!;
        let col = colour[index]!;
        let shade: number;
        if (ch) {
          if (ch === 32) continue;
          shade = lum[index]! | 0;
        } else {
          const brightness = Math.min(1, lum[index]!);
          if (col & 8) {
            col &= 7;
            if (brightness < 0.3) {
              ch = brightness < 0.22 ? 46 : 58;
              shade = 1;
            } else {
              ch = texture.charCodeAt((j * 31 + i) % texture.length);
              shade = brightness < 0.42 ? 0 : brightness < 0.62 ? 1 : 2;
            }
          } else {
            ch = RAMP.charCodeAt(Math.round(brightness * top));
            shade = brightness < 0.34 ? 1 : 2;
          }
        }
        if (noisy) {
          ch = 33 + ((index * 7 + seed * 13) % 90);
          shade = 0;
        }
        ctx.drawImage(atlas, (ch - 32) * glyphW, ((col & 7) * 3 + shade) * glyphH, glyphW, glyphH, i * glyphW, j * glyphH, glyphW, glyphH);
      }
    }
    ctx.font = labelFont;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (const item of labels) {
      if (item.row > scan - 2) continue;
      ctx.fillStyle = palette[COLOURS[item.colour] ?? 'fg'] ?? '#888';
      ctx.globalAlpha = item.dim && item.colour ? 0.82 : 1;
      ctx.fillText(item.text, item.x * dpr, (item.row + 0.5) * glyphH + dpr * 0.5);
    }
    ctx.globalAlpha = 1;
    fig.dirty = reveal < 1.3;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const fig = figures.find((f) => f.stage === entry.target);
          if (!fig) continue;
          fig.visible = entry.isIntersecting;
          if (fig.visible) fig.dirty = true;
        }
      },
      { rootMargin: '80px 0px' },
    );
    for (const fig of figures) observer.observe(fig.stage);
  } else {
    for (const fig of figures) fig.visible = true;
  }

  for (const fig of figures) {
    const { stage } = fig;
    stage.addEventListener('pointerdown', (event) => {
      const mouse = event.pointerType === 'mouse';
      fig.drag = { x: event.clientX, y: event.clientY, yaw: fig.targetYaw, pitch: fig.targetPitch, active: mouse };
      if (mouse) stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener('pointermove', (event) => {
      const drag = fig.drag;
      if (drag) {
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        // On touch, only a clearly sideways drag turns the model; vertical drags scroll the page.
        if (!drag.active && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) drag.active = true;
        if (drag.active) {
          fig.targetYaw = clamp(drag.yaw + dx * 0.012, -1.6, 1.6);
          fig.targetPitch = clamp(drag.pitch + dy * 0.006, -0.35, 0.5);
          fig.dirty = true;
        }
      } else if (event.pointerType === 'mouse') {
        const rect = stage.getBoundingClientRect();
        fig.targetYaw = ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;
        fig.targetPitch = ((event.clientY - rect.top) / rect.height - 0.5) * 0.2;
        fig.dirty = true;
      }
    });
    const release = () => {
      fig.drag = null;
      fig.targetYaw = 0;
      fig.targetPitch = 0;
      fig.dirty = true;
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('pointerleave', () => !fig.drag && release());
  }

  onTheme(() => buildAtlas(true));
  buildAtlas();

  return {
    frame(t, now) {
      for (const fig of figures) {
        if (!fig.visible) continue;
        // With reduced motion the figure is a still: redraw only when something changed.
        if (reduceMotion && !fig.dirty && Math.abs(fig.targetYaw - fig.view.yaw) < 0.002) continue;
        render(fig, t, now);
      }
    },
    relayout() {
      buildAtlas(true);
    },
  };
}
