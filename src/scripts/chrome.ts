// The editor chrome: theme switch, the small-screen file switcher, copy-address buttons
// and smooth scrolling for links within the open file.
import { site } from '../data/site';
import { $, $$, reduceMotion, toggleTheme } from './env';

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
    if (open) $<HTMLAnchorElement>('.tree a[aria-current]', side)?.focus({ preventScroll: true });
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

    // Links to a place in this file scroll there rather than jump.
    const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
    const id = anchor?.getAttribute('href')?.slice(1);
    const destination = id ? document.getElementById(id) : null;
    if (destination) {
      event.preventDefault();
      destination.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (id === 'main') destination.focus({ preventScroll: true });
      return;
    }

    if (side?.classList.contains('open') && !target.closest('#side') && !target.closest('#switch')) closeSwitcher();
  });

  $('#theme')?.addEventListener('click', toggleTheme);

  for (const button of $$<HTMLButtonElement>('[data-copy]')) {
    let timer = 0;
    button.addEventListener('click', () => {
      copyEmail((ok) => {
        const address = button.parentElement ? $('.addr', button.parentElement) : null;
        if (!ok && address) selectText(address);
        button.textContent = ok ? site.ui.copied : site.ui.copyFallback;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => (button.textContent = site.ui.copy), 2600);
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
