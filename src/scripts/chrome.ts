// The editor chrome: theme switch, the small-screen file switcher and copy-address buttons.
import { site } from '../data/site';
import { $, $$, isDark, onTheme, toggleTheme } from './env';

/** Copy the email address. Calls back with whether the clipboard accepted it. */
export function copyEmail(done: (ok: boolean) => void): void {
  try {
    navigator.clipboard.writeText(site.email).then(
      () => done(true),
      () => done(false),
    );
  } catch {
    done(false);
  }
}

export function selectText(el: Element): void {
  const range = document.createRange();
  range.selectNodeContents(el);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
}

export function initChrome(): void {
  // Links within the file glide, but not for anyone moving by keyboard: a glide that is still
  // running when Enter is pressed makes the browser drop the jump.
  let byKeyboard = false;
  const root = document.documentElement;
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    byKeyboard = true;
    root.classList.remove('ready');
  });
  window.addEventListener('load', () => window.setTimeout(() => root.classList.toggle('ready', !byKeyboard), 400));

  const side = $('#side');
  const switcher = $<HTMLButtonElement>('#switch');

  const closeSwitcher = () => {
    side?.classList.remove('open');
    switcher?.setAttribute('aria-expanded', 'false');
  };

  switcher?.addEventListener('click', () => {
    if (!side) return;
    const open = !side.classList.contains('open');
    side.classList.toggle('open', open);
    switcher.setAttribute('aria-expanded', String(open));
    const first = $<HTMLAnchorElement>('.tree a[aria-current]', side) ?? $<HTMLAnchorElement>('.tree a', side);
    if (open) first?.focus({ preventScroll: true });
  });

  // Tabbing out of the list closes it, so it never covers what has the focus.
  side?.addEventListener('focusout', (event) => {
    const to = event.relatedTarget;
    if (to instanceof Node && !side.contains(to) && !switcher?.contains(to)) closeSwitcher();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && side?.classList.contains('open')) {
      closeSwitcher();
      switcher?.focus();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (side?.classList.contains('open') && !target.closest('#side') && !target.closest('#switch')) closeSwitcher();
  });

  // The switch shows which theme is on by its position; say it in words as well.
  const themeNow = $('#themeNow');
  const nameTheme = () => {
    if (themeNow) themeNow.textContent = `, ${site.ui.themeNow} ${isDark() ? site.ui.dark : site.ui.light}`;
  };
  $('#theme')?.addEventListener('click', toggleTheme);
  onTheme(nameTheme);
  nameTheme();

  for (const button of $$<HTMLButtonElement>('[data-copy]')) {
    let timer = 0;
    button.addEventListener('click', () => {
      copyEmail((ok) => {
        const row = button.parentElement;
        const address = row ? $('.addr', row) : null;
        const status = row ? $('[role="status"]', row) : null;
        if (!ok && address) selectText(address);
        // Keep the button's width, so nothing beside it moves while the label changes.
        button.style.minWidth = `${button.offsetWidth}px`;
        button.textContent = ok ? site.ui.copied : site.ui.copyFallback;
        if (status) status.textContent = ok ? site.ui.copyDone : site.ui.copySelected;
        const reset = () => {
          button.textContent = site.ui.copy;
          button.style.minWidth = '';
          if (status) status.textContent = '';
        };
        window.clearTimeout(timer);
        // After a failure there is still something to do, so the message stays until they move on.
        if (ok) timer = window.setTimeout(reset, 2600);
        else button.addEventListener('blur', reset, { once: true });
      });
    });
  }

  // On the 404 page, show the path that was asked for.
  const missing = $('#missingPath');
  if (missing) missing.textContent = `.${window.location.pathname}`;

  // Keep the open tab in view when the tab bar overflows.
  const tabs = $('#tabs');
  const openTab = tabs ? $<HTMLAnchorElement>('a[aria-current]', tabs) : null;
  if (tabs && openTab) {
    const right = openTab.offsetLeft + openTab.offsetWidth;
    if (right > tabs.clientWidth) tabs.scrollLeft = right - tabs.clientWidth + 20;
  }
}
