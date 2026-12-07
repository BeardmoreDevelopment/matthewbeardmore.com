// Small shared helpers for the client scripts.

export const $ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T | null =>
  root.querySelector<T>(selector);
export const $$ = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll<T>(selector));

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

export const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

/** The colour tokens, read from CSS so the canvases follow the theme. */
export const palette: Record<string, string> = {};
const TOKENS = ['bg', 'fg', 'fg-2', 'fg-3', 'kw', 'ty', 'st', 'nu', 'an', 'cm', 'line', 'line-2'];

export function readPalette(): void {
  const style = getComputedStyle(root);
  for (const token of TOKENS) palette[token] = style.getPropertyValue(`--${token}`).trim();
}

export function isDark(): boolean {
  const chosen = root.getAttribute('data-theme');
  return chosen ? chosen === 'dark' : darkQuery.matches;
}

const themeListeners: (() => void)[] = [];
/** Run `fn` whenever the theme changes (by the switch or by the system). */
export const onTheme = (fn: () => void) => themeListeners.push(fn);

function themeChanged(): void {
  readPalette();
  for (const fn of themeListeners) fn();
}

export function toggleTheme(): void {
  const next = isDark() ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try {
    localStorage.setItem('mb-theme', next);
  } catch {
    /* storage may be unavailable; the choice then lasts for this page only */
  }
  themeChanged();
}

darkQuery.addEventListener('change', themeChanged);
readPalette();
