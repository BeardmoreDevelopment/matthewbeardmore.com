// The ASCII models, one per kind of page. Each is a function that draws a frame at time `t`
// (seconds) using the primitives in raster.ts. Words inside a model come from the data files
// (the figure's `labels`, role titles, skill group names, hobbies), never from here, except
// for short decorative code fragments.
import { roles, type Role } from '../../data/roles';
import { skillGroups } from '../../data/skills';
import { site } from '../../data/site';
import { clamp } from '../env';
import { C, R, TEXTURED, box, cam, easeOut, fract, hud, label, labelAt, line, point, project, put, rnd, sphere } from './raster';

export interface View {
  /** Extra rotation from the pointer. */
  yaw: number;
  pitch: number;
  /** The figure's `labels` from the data files. */
  labels: string[];
  /** Slug of the role the page is about, if any. */
  role?: string;
}
export type Model = (t: number, view: View) => void;

const GLYPHS = '{};01<>=/[]()$_';
const TAU = Math.PI * 2;
const code = (ch: string) => ch.charCodeAt(0);

/** README.md: the org as a cloud, with data rising into it. */
const cloudModel: Model = (t, v) => {
  const low = R.wide ? -1.9 : -3.0;
  const bob = Math.sin(t * 0.7) * 0.07 + 0.2;
  cam(0.45 * Math.sin(t * 0.22) + v.yaw, 0.18 + v.pitch, 11, 7.3, 3.5 - low + 0.5);
  R.oy = (low + 3.1) / 2;
  for (let x = -3.2; x <= 3.21; x += 0.8)
    for (let z = -3.2; z <= 3.21; z += 0.8) if (x * x + z * z < 11) point(x, low, z, 46, C.dim, 1);
  R.texture = TEXTURED;
  sphere(-1.6, 0.8 + bob, 0, 1.0, C.ty);
  sphere(-0.35, 1.35 + bob, 0.1, 1.38, C.ty);
  sphere(1.05, 1.0 + bob, 0, 1.12, C.ty);
  sphere(1.95, 0.65 + bob, 0.1, 0.78, C.ty);
  sphere(0.3, 0.7 + bob, 0.75, 1.05, C.ty);
  sphere(-0.75, 0.65 + bob, -0.6, 0.98, C.ty);
  sphere(0.9, 0.6 + bob, -0.7, 0.9, C.ty);
  R.texture = 0;
  for (let i = 0; i < 18; i++) {
    const cx = (rnd(i) - 0.5) * 4.4, cz = (rnd(i + 50) - 0.5) * 2.4;
    const speed = 0.06 + 0.07 * rnd(i + 7), phase = rnd(i + 3);
    for (let k = 0; k < 6; k++) {
      const u = fract(t * speed + phase - k * 0.045);
      const col = k === 0 ? C.fg : [C.st, C.nu, C.st, C.kw][i % 4]!;
      point(cx, low + u * (0.3 - low), cz, GLYPHS.charCodeAt((i * 3 + k) % GLYPHS.length), col, u > 0.94 ? 0 : k === 0 ? 2 : k < 3 ? 1 : 0);
    }
  }
  for (let i = 0; i < 3; i++) {
    const a = t * 0.45 + i * 2.094;
    box(Math.cos(a) * 3.0, low + 0.75 + 0.25 * Math.sin(a * 1.3 + i), Math.sin(a) * 2.0, 0.44, 0.44, 0.44, C.kw, a * 1.5);
  }
  if (v.labels[0]) label(0.05, 1.0 + bob, -1.3, v.labels[0], C.fg);
  if (v.labels[1]) hud(1, -1, v.labels[1]);
  if (v.labels[2]) hud(-1, -1, v.labels[2]);
};

// Lane, request verb, response status, phase, direction.
const PACKETS: [number, string, string, number, number][] = [
  [0, 'GET', '200 OK', 0, 0],
  [1, 'POST', '201', 0.36, 0],
  [2, 'PUT', '204', 0.7, 0],
  [0, 'POST', '201', 0.77, 1],
  [1, 'PATCH', '200 OK', 0.86, 0],
  [2, 'DELETE', '204', 0.2, 0],
];

/** Integration: requests leave the org, pass through one framework, and come back. */
const restModel: Model = (t, v) => {
  const spread = R.wide ? 1.72 : 2.15;
  cam(0.3 + 0.15 * Math.sin(t * 0.3) + v.yaw, 0.26 + v.pitch, 14, R.wide ? 9.9 : 10.9, R.wide ? 7.0 : 8.3);
  const ys = [spread, 0, -spread];
  const ox = R.wide ? 0.45 : 0.2, fromX = -2.5 + ox, fromY = 0.2, toX = 2.7 + ox;
  R.texture = TEXTURED;
  sphere(-4.0 + ox, 0.1, 0, 0.8, C.ty);
  sphere(-3.25 + ox, 0.55, 0, 1.05, C.ty);
  sphere(-2.5 + ox, 0.1, 0, 0.82, C.ty);
  sphere(-3.25 + ox, -0.05, 0.5, 0.85, C.ty);
  R.texture = 0;
  if (v.labels[0]) label(-3.25 + ox, -0.95, 0, v.labels[0], C.ty, 1);
  box(ox, 0, 0, 0.36, spread * 2 + 0.7, 2.7, C.kw);
  if (v.labels[1]) label(ox, spread + 0.35, 0, v.labels[1], C.kw, -3);
  if (v.labels[2]) label(ox, spread + 0.35, 0, v.labels[2], C.kw, -2);
  for (let k = 0; k < 3; k++) {
    const y = ys[k]!;
    box(toX + 0.65, y, 0, 1.3, R.wide ? 0.85 : 1.05, 1.3, C.fg);
    const name = v.labels[3 + k];
    if (name) label(toX + 0.65, y - (R.wide ? 0.45 : 0.55), 0, name, C.fg, 2);
    line(fromX, fromY, 0, ox, y * 0.45, 0, C.dim, 46, 2, 2);
    line(ox, y * 0.45, 0, toX, y, 0, C.dim, 46, 2, 2);
  }
  for (const [lane, verb, status, phase, reversed] of PACKETS) {
    const u = fract(t * 0.1 + phase);
    const outbound = u < 0.5;
    let s = outbound ? u * 2 : (1 - u) * 2;
    if (reversed) s = 1 - s;
    const laneY = ys[lane]!, gateY = laneY * 0.45;
    const x = s < 0.5 ? fromX + (ox - fromX) * s * 2 : ox + (toX - ox) * (s - 0.5) * 2;
    const y = s < 0.5 ? fromY + (gateY - fromY) * s * 2 : gateY + (laneY - gateY) * (s - 0.5) * 2;
    if (Math.abs(x - ox) < 0.3) continue; // inside the framework
    sphere(x, y, 0, 0.21, outbound ? C.nu : C.st, 1.6);
    label(x, y, 0, outbound ? verb : status, outbound ? C.nu : C.st, -1);
  }
  hud(1, 0, 'Http.send(req)');
};

/** Async: jobs moving along three lanes, from queued to running to done. */
const queueModel: Model = (t, v) => {
  cam(0.1 + 0.09 * Math.sin(t * 0.3) + v.yaw, 0.36 + v.pitch, 14, 11.7, 6.8);
  const ys = [1.55, -0.05, -1.65], speeds = [0.05, 0.068, 0.042], half = 4.5;
  line(-1.5, 2.5, 0.6, -1.5, -2.3, 0.6, C.dim, 58, 0, 2);
  line(1.5, 2.5, 0.6, 1.5, -2.3, 0.6, C.dim, 58, 0, 2);
  if (v.labels[0]) label(-3.0, 2.6, 0, v.labels[0], C.fg, -1);
  if (v.labels[1]) label(0, 2.6, 0, v.labels[1], C.kw, -1);
  if (v.labels[2]) label(3.0, 2.6, 0, v.labels[2], C.st, -1);
  for (let lane = 0; lane < 3; lane++) {
    const laneY = ys[lane]!;
    let previous: number | null = null;
    box(0, laneY - 0.07, 0, 2 * half + 1, 0.12, 1.1, C.dim, 0, 1.15);
    for (let j = 0; j < 3; j++) {
      const u = fract(t * speeds[lane]! + j / 3 + lane * 0.21);
      const x = -half + 2 * half * u;
      const stage = x < -1.5 ? 0 : x < 1.5 ? 1 : 2;
      const y = laneY + 0.34 + (stage === 1 ? 0.22 * Math.abs(Math.sin(t * 4 + j * 2 + lane)) : 0);
      box(x, y, 0, 0.95, 0.62, 0.8, [C.fg, C.kw, C.st][stage]!, 0, stage === 0 ? 0.8 : 1);
      // The middle lane shows a dependent job: it waits on the one ahead.
      if (lane === 1) {
        if (previous !== null && previous > x + 1.1) line(x + 0.5, laneY + 0.34, 0, previous - 0.5, laneY + 0.34, 0, C.nu, 61, 0, 2);
        previous = x;
      }
    }
  }
  hud(1, 0, 'System.enqueueJob(job)');
  hud(-1, -1, 'Queueable');
};

// x, y, width, height, colour, tag, fly-in direction x and y.
const TILES: [number, number, number, number, number, string, number, number][] = [
  [0, 1.85, 5.7, 0.62, C.kw, '<c-header>', 1, 1],
  [-2.1, -0.35, 1.5, 3.25, C.ty, '<c-nav>', -1, 0.2],
  [0.85, 0.62, 3.95, 1.3, C.fg, '<c-search>', 1, -0.4],
  [-0.15, -1.25, 1.95, 1.95, C.st, '<c-list>', -0.6, -1],
  [1.85, -1.25, 1.95, 1.95, C.nu, '<c-card>', 1, -1],
];

/** LWC: a page assembling itself from component tiles. */
const pageModel: Model = (t, v) => {
  cam(0.42 * Math.sin(t * 0.3) + v.yaw, 0.12 + v.pitch, 13, 7.6, 6.2);
  const p = fract(t / 11 + 0.3);
  const a = -3.1, b = 3.1, c = -2.45, e = 2.45;
  line(a, c, 0.2, b, c, 0.2, C.dim, 0, 0, 2);
  line(a, e, 0.2, b, e, 0.2, C.dim, 0, 0, 2);
  line(a, c, 0.2, a, e, 0.2, C.dim, 0, 0, 2);
  line(b, c, 0.2, b, e, 0.2, C.dim, 0, 0, 2);
  TILES.forEach(([x, y, w, h, col, tag, dx, dy], i) => {
    const arrived = easeOut((p - (0.04 + i * 0.08)) / 0.14) * (1 - Math.pow(clamp((p - (0.86 + i * 0.02)) / 0.1, 0, 1), 3));
    const away = 1 - arrived;
    box(x + away * dx * 3.2, y + away * dy * 2.4, away * 7, w, h, 0.3, col, away * 1.8);
    if (arrived > 0.985) label(x, y, -0.2, tag, col);
  });
  hud(1, 0, '<template>');
  hud(1, -1, '</template>');
};

/** A small team of peers: four nodes on one level, all connected, and an empty place above. */
const teamModel: Model = (t, v) => {
  cam(t * 0.22 + v.yaw, 0.44 + v.pitch, 12, 7.4, R.wide ? 5.6 : 6.4);
  R.oy = 0.35;
  const radius = 2.3, colours = [C.kw, C.ty, C.st, C.nu];
  const xs: number[] = [], zs: number[] = [];
  for (let i = 0; i < 4; i++) {
    xs.push(Math.cos((i * TAU) / 4) * radius);
    zs.push(Math.sin((i * TAU) / 4) * radius);
  }
  for (let x = -3.2; x <= 3.21; x += 0.8)
    for (let z = -3.2; z <= 3.21; z += 0.8) if (x * x + z * z < 11.5) point(x, -0.75, z, 46, C.dim, 1);
  let edge = 0;
  for (let i = 0; i < 4; i++) {
    sphere(xs[i]!, 0, zs[i]!, 0.56, colours[i]!);
    for (let j = i + 1; j < 4; j++) {
      line(xs[i]!, 0, zs[i]!, xs[j]!, 0, zs[j]!, C.dim, 0, 0, 2);
      // Work passed between peers.
      const u = fract(t * 0.16 + edge * 0.37);
      const s = edge % 2 ? 1 - u : u;
      sphere(xs[i]! + (xs[j]! - xs[i]!) * s, 0, zs[i]! + (zs[j]! - zs[i]!) * s, 0.15, C.fg, 1.6);
      edge++;
    }
  }
  // Where a manager would be: an empty, dotted outline.
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14 - t * 0.3;
    point(Math.cos(a) * 0.62, 2.15, Math.sin(a) * 0.62, 46, C.dim, 2);
  }
  label(0, 2.15, 0, 'null', C.dim, 0, true);
  hud(1, 0, 'Manager manager = null;');
  if (v.labels[0]) hud(1, -1, v.labels[0], C.fg, false);
};

/** A backend and a vending machine exchanging monitoring, payment and error messages. */
const vendingModel: Model = (t, v) => {
  cam(0.24 + 0.16 * Math.sin(t * 0.3) + v.yaw, 0.2 + v.pitch, 14, R.wide ? 10.4 : 11.6, R.wide ? 6.6 : 7.6);
  const serverX = -3.5, machineX = 3.0;
  // The backend: three stacked units with status lights.
  for (let i = 0; i < 3; i++) {
    const y = 0.95 - i * 0.78;
    box(serverX, y, 0, 2.0, 0.6, 1.5, C.ty);
    const lit = Math.sin(t * 5 + i * 2.1) > -0.2;
    point(serverX - 0.7, y, -0.8, 42, lit ? C.st : C.dim, lit ? 2 : 1);
    point(serverX - 0.4, y, -0.8, 45, C.dim, 2);
    point(serverX - 0.25, y, -0.8, 45, C.dim, 2);
  }
  if (v.labels[0]) label(serverX, -1.05, 0, v.labels[0], C.ty, 2);
  // The machine: a cabinet with a grid of cans and a tray.
  box(machineX, 0.1, 0, 2.1, 3.9, 1.5, C.fg, 0, 0.72);
  const drop = fract(t * 0.14);
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 3; col++) {
      const x = machineX + (col - 1) * 0.58;
      let y = 1.55 - row * 0.62;
      // One can at a time is dispensed: it falls to the tray, then the row is restocked.
      if (row === 3 && col === 1) {
        if (drop > 0.55 && drop < 0.8) y -= ((drop - 0.55) / 0.25) * 0.9;
        else if (drop >= 0.8) continue;
      }
      box(x, y, -0.84, 0.34, 0.44, 0.16, row % 2 ? C.nu : C.kw, 0, 1.2);
    }
  box(machineX, -1.45, -0.84, 1.6, 0.22, 0.14, C.dim, 0, 1.3);
  if (v.labels[1]) label(machineX, -1.85, 0, v.labels[1], C.fg, 2);
  // Three kinds of message between them.
  const ys = [1.2, 0.15, -0.9];
  const x0 = serverX + 1.1, x1 = machineX - 1.15;
  const kinds: [number, number, number][] = [
    [-1, C.st, 0.13], // monitoring: machine to backend
    [1, C.nu, 0.1], // payments: there and back
    [-1, C.kw, 0.06], // errors: occasional, machine to backend
  ];
  kinds.forEach(([direction, col, speed], k) => {
    const y = ys[k]!;
    line(x0, y, 0, x1, y, 0, C.dim, 46, 2, 2);
    let u = fract(t * speed + k * 0.31);
    if (k === 1) u = u < 0.5 ? u * 2 : (1 - u) * 2;
    else if (direction < 0) u = 1 - u;
    const x = x0 + (x1 - x0) * u;
    sphere(x, y, 0, 0.2, col, 1.6);
    const name = v.labels[2 + k];
    if (name) label(x, y, 0, name, col, -1);
  });
  hud(1, 0, 'app = Flask(__name__)');
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** "Mar 2023" to a month count; null for "present". */
function monthOf(text: string): number | null {
  const match = /([a-z]{3})[a-z]*\s+(\d{4})/i.exec(text);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1]!.toLowerCase());
  return month < 0 ? null : Number(match[2]) * 12 + month;
}

interface Span {
  role: Role;
  startText: string;
  start: number;
  end: number | null;
  lane: number;
}
// Lanes are employers, in the order they appear in roles.ts (newest first).
const spans: Span[] = (() => {
  const employers: string[] = [];
  return roles.map((role) => {
    const [from = '', to = ''] = role.dates.split('–').map((part) => part.trim());
    if (!employers.includes(role.employer)) employers.push(role.employer);
    return { role, startText: from, start: monthOf(from) ?? 0, end: monthOf(to), lane: employers.indexOf(role.employer) };
  });
})();

/** The experience index: a commit graph with one node per role, placed by date. */
const graphModel: Model = (t, v) => {
  cam(0.42 * Math.sin(t * 0.25) + v.yaw, 0.06 + v.pitch, 14, 9.0, 8.0);
  if (!spans.length) return;
  const first = Math.min(...spans.map((s) => s.start));
  const origin = Math.floor(first / 12) * 12;
  const last = Math.max(...spans.map((s) => s.start));
  const top = 3.5, bottom = -3.45;
  const perMonth = (top - bottom) / (last - origin + 8);
  const yOf = (month: number) => bottom + (month - origin) * perMonth;
  const laneX = (lane: number) => -2.2 - Math.min(lane, 3) * 0.8;
  const laneZ = (lane: number) => -0.9 + Math.min(lane, 3) * 0.9;
  const laneColour = (lane: number) => [C.kw, C.ty, C.nu, C.st][lane % 4]!;

  const longest = Math.max(...spans.map((s) => s.startText.length + 2 + s.role.title.length));
  const stageWidth = R.W * R.cellW;
  const textX = Math.min(stageWidth * 0.4, stageWidth - 6 - longest * R.labelW);

  // Role names sit in a column to the right. Their type is taller than a cell, so names of
  // roles that started close together are nudged apart, working up from the bottom.
  const nodes = spans
    .map((span) => {
      const x = laneX(span.lane), z = laneZ(span.lane), y0 = yOf(span.start);
      const seen = project(x, y0, z);
      return { span, x, z, y0, seen, col: Math.floor(R.px), row: Math.floor(R.py), textRow: Math.floor(R.py) };
    })
    .sort((a, b) => b.row - a.row);
  nodes.forEach((node, i) => {
    const below = nodes[i - 1];
    if (below && below.textRow - node.textRow < 2) node.textRow = below.textRow - 2;
  });

  for (const { span, x, z, y0, seen, col: nodeCol, row, textRow } of nodes) {
    const col = laneColour(span.lane);
    const y1 = span.end === null ? top : yOf(span.end);
    const current = span.end === null;
    const here = v.role === span.role.slug;
    line(x, y0, z, x, y1, z, col, 0, 0, 2);
    sphere(x, y0, z, current ? 0.36 + 0.05 * Math.sin(t * 3) : 0.3, col, 1.6);
    if (seen) {
      const stop = Math.floor(textX / R.cellW) - 1;
      for (let c = nodeCol + 4; c < stop; c += 2) put(c, row, 0, 46, C.dim, 2);
      labelAt(textX, textRow, `${span.startText}  ${span.role.title}`, current || here ? C.kw : C.fg);
    }
    if (current) label(x, top, z, 'present', C.kw, -1);
    // A move straight from one employer to the next joins the two lanes.
    const next = spans.find((other) => other.lane !== span.lane && other.start === span.end);
    if (next && span.end !== null) line(x, yOf(span.end), z, laneX(next.lane), yOf(span.end), laneZ(next.lane), C.dim, 0, 0, 2);
  }
  for (let month = origin; yOf(month) <= top - 0.3; month += 12) {
    if (project(-4.4, yOf(month), 0)) labelAt(4, Math.floor(R.py), String(month / 12), C.dim, 1, true);
  }
};

/** Skills: the groups as one stack, with work moving up and down through it. */
const stackModel: Model = (t, v) => {
  const n = skillGroups.length;
  // On a wide, short stage the layers are wider, shallower and closer together.
  const wide = R.wide;
  const gap = n > 1 ? Math.min(wide ? 1.2 : 1.45, 5.2 / (n - 1)) : 0;
  const width = wide ? 5.0 : 3.8, depth = wide ? 1.6 : 2.4, thick = wide ? 0.36 : 0.42;
  const topY = (gap * (n - 1)) / 2;
  cam(0.6 + 0.3 * Math.sin(t * 0.28) + v.yaw, (wide ? 0.3 : 0.36) + v.pitch, 13, width + 2.7, topY * 2 + (wide ? 2.4 : 3.4));
  const colours = [C.kw, C.ty, C.st, C.nu, C.fg];
  const rail = width * 0.3;
  const railTop = topY + 0.9, railBottom = -topY - 0.9;
  line(-rail, railTop, 0.5, -rail, railBottom, 0.5, C.dim, 0, 0, 2);
  line(rail, railTop, 0.5, rail, railBottom, 0.5, C.dim, 0, 0, 2);
  skillGroups.forEach((group, i) => {
    const y = topY - i * gap, col = colours[i % colours.length]!;
    box(0, y, 0, width, thick, depth, col);
    label(0, y - thick / 2, -depth / 2, group.name, col, 1);
  });
  for (let i = 0; i < 3; i++) {
    const u = fract(t * 0.2 + i / 3);
    sphere(-rail, railTop - (railTop - railBottom) * u, 0.5, 0.19, C.fg, 1.6);
    sphere(rail, railBottom + (railTop - railBottom) * u, 0.5, 0.19, C.nu, 1.6);
  }
  hud(1, 0, 'skills.yml');
};

const FONT: Record<string, string[]> = {
  '{': ['..##.', '.#...', '.#...', '#....', '.#...', '.#...', '..##.'],
  '}': ['.##..', '...#.', '...#.', '....#', '...#.', '...#.', '.##..'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  '@': ['.#####.', '#.....#', '#.###.#', '#.#.#.#', '#.####.', '#......', '.#####.'],
  '4': ['#..#.', '#..#.', '#..#.', '#####', '...#.', '...#.', '...#.'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
};

/** Extruded pixel letters, built from small boxes. `lift` raises each letter separately. */
function voxels(text: string, size: number, depth: number, colours: number[], y: number, lift?: (index: number) => number): void {
  const glyphs = Array.from(text, (ch) => FONT[ch] ?? []);
  const total = glyphs.reduce((sum, g) => sum + (g[0]?.length ?? 0) + 1, -1);
  let x = (-total * size) / 2;
  glyphs.forEach((glyph, index) => {
    const raise = lift ? lift(index) : 0;
    glyph.forEach((row, r) => {
      for (let c = 0; c < row.length; c++)
        if (row[c] === '#')
          box(x + (c + 0.5) * size, y + raise + (glyph.length / 2 - r - 0.5) * size, 0, size * 1.02, size * 1.02, depth, colours[index % colours.length]!);
    });
    x += ((glyph[0]?.length ?? 0) + 1) * size;
  });
}

/** About: initials in braces, with the hobbies in orbit. */
const authorModel: Model = (t, v) => {
  cam(0.62 * Math.sin(t * 0.33) + v.yaw, 0.14 + 0.05 * Math.sin(t * 0.5) + v.pitch, 14, 9.4, 6.4);
  for (let x = -4; x <= 4.01; x += 0.8) for (let z = -2.4; z <= 2.41; z += 0.8) point(x, -0.9, z, 46, C.dim, 1);
  voxels('{MB}', 0.34, 0.9, [C.kw, C.fg, C.ty, C.kw], 0.9);
  const hobbies = site.about.offTheClock.hobbies;
  hobbies.forEach((hobby, i) => {
    const a = t * 0.22 + (i * TAU) / hobbies.length;
    const depth = Math.sin(a);
    if (depth > 0.1) return; // behind the letters
    label(Math.cos(a) * 3.2, -1.55 - (i % 3) * 0.62, depth * 2, hobby, depth < -0.55 ? C.fg : C.dim, 0, depth >= -0.55);
  });
  hud(1, 0, `// ${site.about.offTheClock.title}`);
};

/** Contact: an at sign, with glyphs in orbit. */
const atModel: Model = (t, v) => {
  cam(0.75 * Math.sin(t * 0.4) + v.yaw, 0.16 + v.pitch, 12, 6.6, 5.6);
  voxels('@', 0.5, 1.0, [C.kw], 0.15);
  for (let i = 0; i < 40; i++) {
    const a = t * 0.3 + i * 0.157;
    point(Math.cos(a) * 2.9, 0.15 + 0.5 * Math.sin(a * 2 + t * 0.4), Math.sin(a) * 2.9, GLYPHS.charCodeAt(i % GLYPHS.length), [C.ty, C.st, C.nu, C.fg][i % 4]!, i % 3 ? 1 : 2);
  }
  hud(1, 0, '$ ./contact.sh');
  hud(1, -1, site.location, C.fg, false);
};

/** 404: the number itself, with question marks drifting past. */
const missingModel: Model = (t, v) => {
  cam(0.5 * Math.sin(t * 0.35) + v.yaw, 0.14 + v.pitch, 13, 7.6, 5.8);
  for (let x = -3.6; x <= 3.61; x += 0.8) for (let z = -2.4; z <= 2.41; z += 0.8) point(x, -1.6, z, 46, C.dim, 1);
  voxels('404', 0.36, 0.9, [C.kw, C.ty, C.kw], 0.2, (i) => 0.14 * Math.sin(t * 1.3 + i * 1.7));
  for (let i = 0; i < 16; i++) {
    const u = fract(t * (0.03 + 0.03 * rnd(i)) + rnd(i + 9));
    point((rnd(i + 20) - 0.5) * 7.4, -1.6 + u * 4.2, (rnd(i + 40) - 0.5) * 3 - 0.2, code('?'), C.dim, u > 0.85 || u < 0.1 ? 0 : 2);
  }
  hud(1, 0, '$ cat');
  hud(1, -1, 'ENOENT');
};

export const models: Record<string, Model> = {
  cloud: cloudModel,
  rest: restModel,
  queue: queueModel,
  page: pageModel,
  team: teamModel,
  vending: vendingModel,
  graph: graphModel,
  stack: stackModel,
  author: authorModel,
  at: atModel,
  missing: missingModel,
};
