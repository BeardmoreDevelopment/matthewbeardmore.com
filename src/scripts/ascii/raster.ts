// A small software rasteriser that draws 3D primitives onto a grid of character cells.
// Each cell ends up with a depth, a brightness, a colour and (for lines, points and text)
// an explicit character; figures.ts turns the grid into glyphs on a canvas.
// No WebGL and no library: the grids are tiny, so plain typed arrays are fast enough for a phone.

/** Colour slots; figures.ts maps them to the syntax palette. */
export const C = { dim: 0, fg: 1, kw: 2, ty: 3, st: 4, nu: 5 } as const;
/** Added to a colour to fill the surface with source text instead of the brightness ramp. */
export const TEXTURED = 8;

export interface Label {
  /** Left edge, anchor or right edge in CSS pixels, depending on `align`. */
  x: number;
  row: number;
  text: string;
  colour: number;
  /** 0 centred on x, 1 starting at x, 2 ending at x. */
  align: number;
  dim: boolean;
}

/** State of the grid being drawn. Models read sizes from here. */
export const R = {
  W: 0,
  H: 0,
  /** Cell size in CSS pixels. */
  cellW: 6,
  cellH: 12,
  /** Width of one label character in CSS pixels. */
  labelW: 6.5,
  /** True when the stage is clearly wider than tall (phones, tablets). */
  wide: false,
  /** Last projected point, in cells. */
  px: 0,
  py: 0,
  /** Last transformed point's depth. */
  vz: 0,
  /** World height the camera is centred on. */
  oy: 0,
  /** 0, or TEXTURED while drawing surfaces that should be filled with source text. */
  texture: 0,
};

let depth: Float32Array = new Float32Array(0);
let lum: Float32Array = new Float32Array(0);
let colour: Uint8Array = new Uint8Array(0);
let glyph: Uint8Array = new Uint8Array(0);
const labels: Label[] = [];

let cosYaw = 1, sinYaw = 0, cosPitch = 1, sinPitch = 0, camDist = 10, focal = 100;
let vx = 0, vy = 0;

// Light direction in view space (from upper left, towards the viewer) and ambient level.
const LX = -0.46, LY = 0.68, LZ = -0.57, AMBIENT = 0.2;

export const EMPTY = 1e9;

/** Point the rasteriser at a grid and clear it. */
export function begin(buffers: { d: Float32Array; l: Float32Array; c: Uint8Array; k: Uint8Array }, W: number, H: number): void {
  depth = buffers.d;
  lum = buffers.l;
  colour = buffers.c;
  glyph = buffers.k;
  R.W = W;
  R.H = H;
  R.wide = W * R.cellW > H * R.cellH * 1.18;
  depth.fill(EMPTY);
  glyph.fill(0);
  labels.length = 0;
}

/** Orbit camera. `fitW` x `fitH` is the world-space box that must fit the stage. */
export function cam(yaw: number, pitch: number, dist: number, fitW: number, fitH: number): void {
  cosYaw = Math.cos(yaw);
  sinYaw = Math.sin(yaw);
  cosPitch = Math.cos(pitch);
  sinPitch = Math.sin(pitch);
  camDist = dist;
  R.texture = 0;
  R.oy = 0;
  focal = Math.min((R.W * R.cellW) / fitW, (R.H * R.cellH) / fitH) * dist;
}

/** World to view space. */
function view(x: number, y: number, z: number): void {
  y -= R.oy;
  const xr = x * cosYaw + z * sinYaw;
  const zr = -x * sinYaw + z * cosYaw;
  vx = xr;
  vy = y * cosPitch + zr * sinPitch;
  R.vz = -y * sinPitch + zr * cosPitch + camDist;
}

/** View space to cells. */
function toCells(): void {
  const k = focal / R.vz;
  R.px = R.W / 2 + (vx * k) / R.cellW;
  R.py = R.H / 2 - (vy * k) / R.cellH;
}

/** Project a world point; the result is in R.px, R.py (cells) and R.vz (depth). */
export function project(x: number, y: number, z: number): boolean {
  view(x, y, z);
  if (R.vz < 0.5) return false;
  toCells();
  return true;
}

const TX = new Float32Array(8), TY = new Float32Array(8), TZ = new Float32Array(8);
const SX = new Float32Array(8), SY = new Float32Array(8);

function triangle(a: number, b: number, c: number, brightness: number, col: number): void {
  const W = R.W, H = R.H;
  const ax = SX[a]!, ay = SY[a]!, bx = SX[b]!, by = SY[b]!, cx = SX[c]!, cy = SY[c]!;
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (area > -1e-6 && area < 1e-6) return;
  const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx)));
  const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
  const inv = 1 / area, za = TZ[a]!, zb = TZ[b]!, zc = TZ[c]!;
  for (let j = y0; j <= y1; j++) {
    const yy = j + 0.5;
    for (let i = x0; i <= x1; i++) {
      const xx = i + 0.5;
      const w0 = ((bx - xx) * (cy - yy) - (by - yy) * (cx - xx)) * inv;
      if (w0 < 0) continue;
      const w1 = ((cx - xx) * (ay - yy) - (cy - yy) * (ax - xx)) * inv;
      if (w1 < 0) continue;
      const w2 = 1 - w0 - w1;
      if (w2 < 0) continue;
      const z = w0 * za + w1 * zb + w2 * zc;
      const index = j * W + i;
      if (z < depth[index]!) {
        depth[index] = z;
        lum[index] = brightness;
        colour[index] = col;
        glyph[index] = 0;
      }
    }
  }
}

const QUADS = [0, 1, 3, 2, 4, 6, 7, 5, 0, 4, 5, 1, 2, 3, 7, 6, 0, 2, 6, 4, 1, 5, 7, 3];

/** A flat-shaded box centred on (x, y, z), optionally turned about its vertical axis. */
export function box(x: number, y: number, z: number, w: number, h: number, d: number, col: number, turn = 0, gain = 1): void {
  const hw = w / 2, hh = h / 2, hd = d / 2;
  const c = Math.cos(turn), s = Math.sin(turn);
  let n = 0;
  for (let ix = -1; ix <= 1; ix += 2)
    for (let iy = -1; iy <= 1; iy += 2)
      for (let iz = -1; iz <= 1; iz += 2) {
        const lx = ix * hw, lz = iz * hd;
        view(x + lx * c + lz * s, y + iy * hh, z - lx * s + lz * c);
        toCells();
        TX[n] = vx; TY[n] = vy; TZ[n] = R.vz; SX[n] = R.px; SY[n] = R.py;
        n++;
      }
  col |= R.texture;
  for (let q = 0; q < 24; q += 4) {
    const a = QUADS[q]!, b = QUADS[q + 1]!, cc = QUADS[q + 2]!, dd = QUADS[q + 3]!;
    const ux = TX[b]! - TX[a]!, uy = TY[b]! - TY[a]!, uz = TZ[b]! - TZ[a]!;
    const wx = TX[dd]! - TX[a]!, wy = TY[dd]! - TY[a]!, wz = TZ[dd]! - TZ[a]!;
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= length; ny /= length; nz /= length;
    // Two-sided: turn the normal towards the viewer and let the depth buffer sort the faces.
    if (nx * TX[a]! + ny * TY[a]! + nz * TZ[a]! > 0) { nx = -nx; ny = -ny; nz = -nz; }
    const brightness = (AMBIENT + (1 - AMBIENT) * Math.max(0, nx * LX + ny * LY + nz * LZ)) * gain;
    triangle(a, b, cc, brightness, col);
    triangle(a, cc, dd, brightness, col);
  }
}

/** A smooth-shaded sphere, drawn analytically (no triangles). */
export function sphere(x: number, y: number, z: number, r: number, col: number, gain = 1): void {
  view(x, y, z);
  toCells();
  col |= R.texture;
  const W = R.W, H = R.H, cellW = R.cellW, cellH = R.cellH;
  const radius = (r * focal) / R.vz, cz = R.vz, cx = R.px, cy = R.py;
  const rx = radius / cellW, ry = radius / cellH;
  const x0 = Math.max(0, Math.floor(cx - rx)), x1 = Math.min(W - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry)), y1 = Math.min(H - 1, Math.ceil(cy + ry));
  for (let j = y0; j <= y1; j++)
    for (let i = x0; i <= x1; i++) {
      const dx = ((i + 0.5 - cx) * cellW) / radius, dy = (-(j + 0.5 - cy) * cellH) / radius;
      const q = dx * dx + dy * dy;
      if (q >= 1) continue;
      const nz = -Math.sqrt(1 - q), zz = cz + nz * r, index = j * W + i;
      if (zz < depth[index]!) {
        depth[index] = zz;
        lum[index] = (AMBIENT + (1 - AMBIENT) * Math.max(0, dx * LX + dy * LY + nz * LZ)) * gain;
        colour[index] = col;
        glyph[index] = 0;
      }
    }
}

/** Write one character into a cell, if nothing nearer is there. `shade` is 0, 1 or 2. */
export function put(i: number, j: number, z: number, code: number, col: number, shade: number): void {
  if (i < 0 || j < 0 || i >= R.W || j >= R.H) return;
  const index = j * R.W + i;
  if (z >= depth[index]!) return;
  depth[index] = z;
  glyph[index] = code;
  colour[index] = col;
  lum[index] = shade;
}

/** One character at a world position. */
export function point(x: number, y: number, z: number, code: number, col: number, shade: number): void {
  if (project(x, y, z)) put(Math.floor(R.px), Math.floor(R.py), R.vz, code, col, shade);
}

/** A line of characters. With no `code` it picks - / | \ from the line's slope. */
export function line(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, col: number, code = 0, dash = 0, shade = 1): void {
  if (!project(x0, y0, z0)) return;
  const ax = R.px, ay = R.py, az = R.vz;
  if (!project(x1, y1, z1)) return;
  const bx = R.px, by = R.py, bz = R.vz;
  const steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)));
  if (!code) {
    let angle = Math.atan2(-(by - ay) * R.cellH, (bx - ax) * R.cellW);
    if (angle < 0) angle += Math.PI;
    code = angle < 0.39 || angle > 2.75 ? 45 : angle < 1.18 ? 47 : angle < 1.96 ? 124 : 92;
  }
  for (let s = 0; s <= steps; s++) {
    if (dash && s % dash) continue;
    const u = steps ? s / steps : 0;
    put(Math.floor(ax + (bx - ax) * u), Math.floor(ay + (by - ay) * u), az + (bz - az) * u - 0.06, code, col, shade);
  }
}

/** A text label anchored to a world position. Labels are drawn over the grid in larger type. */
export function label(x: number, y: number, z: number, text: string, col: number, rowOffset = 0, dim = false): void {
  if (!project(x, y, z)) return;
  labels.push({ x: R.px * R.cellW, row: Math.floor(R.py + rowOffset), text, colour: col, align: 0, dim });
}

/** A text label at a fixed place on the stage. */
export function labelAt(x: number, row: number, text: string, col: number, align = 1, dim = false): void {
  labels.push({ x, row, text, colour: col, align, dim });
}

/** A label in a corner: side -1 is right, 1 is left; row counts from the bottom when negative. */
export function hud(side: number, row: number, text: string, col: number = C.dim, dim = true): void {
  labelAt(side < 0 ? R.W * R.cellW - 6 : 6, row < 0 ? R.H + row : row, text, col, side < 0 ? 2 : 1, dim);
}

export interface PlacedLabel {
  x: number;
  row: number;
  text: string;
  colour: number;
  dim: boolean;
}

/** Clear the cells behind each label so it stays crisp, and return where to draw them. */
export function placeLabels(): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  const maxX = R.W * R.cellW;
  for (const item of labels) {
    if (item.row < 0 || item.row >= R.H) continue;
    const width = item.text.length * R.labelW;
    let x = item.align === 1 ? item.x : item.align === 2 ? item.x - width : item.x - width / 2;
    if (x + width > maxX - 3) x = maxX - 3 - width;
    if (x < 3) x = 3;
    // Two labels passing each other: the first one placed keeps the space.
    if (placed.some((p) => p.row === item.row && x < p.x + p.text.length * R.labelW + 4 && p.x < x + width + 4)) continue;
    const i0 = Math.max(0, Math.floor((x - 3) / R.cellW)), i1 = Math.min(R.W - 1, Math.floor((x + width + 2) / R.cellW));
    for (let i = i0; i <= i1; i++) {
      const index = item.row * R.W + i;
      depth[index] = -1;
      glyph[index] = 32;
    }
    placed.push({ x, row: item.row, text: item.text, colour: item.colour, dim: item.dim });
  }
  labels.length = 0;
  return placed;
}

// Small helpers the models share.
export const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
export const fract = (v: number) => v - Math.floor(v);
export const easeOut = (v: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3);
