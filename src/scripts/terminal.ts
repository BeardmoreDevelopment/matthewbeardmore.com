// The terminal on the contact page. It only reads the site's own data and never sends
// anything anywhere: "email" copies the address, "open" follows a link.
import { roles, rolePath } from '../data/roles';
import { skillGroups } from '../data/skills';
import { site } from '../data/site';
import { allFiles, type FileEntry } from '../lib/files';
import { copyEmail, selectText } from './chrome';
import { $, $$, isDark, toggleTheme } from './env';

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch] ?? ch);

export function initTerminal(): void {
  const out = $('#termOut');
  const form = $<HTMLFormElement>('#termForm');
  const input = $<HTMLInputElement>('#termCmd');
  if (!out || !form || !input) return;

  function print(html: string, className = ''): HTMLElement {
    const row = document.createElement('div');
    row.className = `term__line ${className}`.trim();
    row.innerHTML = html;
    out!.appendChild(row);
    out!.scrollTop = out!.scrollHeight;
    return row;
  }

  const link = (file: FileEntry) => `<a href="${file.href}">${escapeHtml(file.path)}</a>`;

  function findFile(query: string): FileEntry | undefined {
    const q = query.toLowerCase().replace(/^\.?\//, '').replace(/\/$/, '');
    if (!q) return undefined;
    return (
      allFiles.find((f) => f.path.toLowerCase() === q || f.name.toLowerCase() === q) ??
      allFiles.find((f) => f.href.replace(/\//g, '') === q.replace(/\//g, '')) ??
      allFiles.find((f) => f.name.toLowerCase().startsWith(q) || f.path.toLowerCase().startsWith(q))
    );
  }

  const commands: Record<string, () => void> = {
    help() {
      print(
        [
          '<b>help</b>        this list',
          '<b>experience</b>  roles, employers and dates',
          '<b>skills</b>      the skill groups',
          '<b>email</b>       copy the address',
          '<b>hire</b>        what to email me about',
          '<b>ls</b>          list the files',
          '<b>open</b> <em>file</em>   open a file, e.g. open skills.yml',
          '<b>theme</b>       switch light / dark',
          '<b>clear</b>       empty this window',
        ].join('\n'),
      );
    },
    experience() {
      for (const role of roles) {
        print(
          `<b>${escapeHtml(role.title)}</b>  <em>${escapeHtml(role.dates)}</em>\n  ${escapeHtml(role.employer)}\n  <a href="${rolePath(role)}">experience/${escapeHtml(role.file)}</a>`,
        );
      }
    },
    skills() {
      for (const group of skillGroups) print(`<b>${escapeHtml(group.name)}</b>\n  ${group.items.map(escapeHtml).join(', ')}`);
      print('<a href="/skills/">skills.yml</a>', 'dim');
    },
    email() {
      copyEmail((ok) => {
        if (ok) {
          print(`copied to clipboard: <b>${escapeHtml(site.email)}</b>`);
          return;
        }
        const row = print(`could not reach the clipboard here. The address is:\n<b class="term__addr">${escapeHtml(site.email)}</b>`);
        const address = $('.term__addr', row);
        if (address) selectText(address);
      });
    },
    hire() {
      const { lede, contractor } = site.contact;
      print(
        `${escapeHtml(lede)}\n${escapeHtml(contractor.text)}\n<a href="${contractor.href}">${escapeHtml(contractor.linkText)}</a>`,
      );
      if (site.cv) print(`<a href="${site.cv}">${escapeHtml(site.cvButton)}</a>`);
      for (const profile of site.profiles) print(`<a href="${profile.href}">${escapeHtml(profile.label)}</a>`);
    },
    ls() {
      print(allFiles.map(link).join('\n'));
    },
    theme() {
      toggleTheme();
      print(`theme: ${isDark() ? site.ui.dark : site.ui.light}`);
    },
    whoami() {
      print('visitor');
    },
    pwd() {
      print(`/${escapeHtml(site.repo)}`);
    },
    clear() {
      out.innerHTML = '';
    },
  };

  // Other words people try.
  const aliases: Record<string, string> = {
    'contact.sh': 'email',
    contact: 'hire',
    cv: site.cv ? 'hire' : 'experience',
    resume: site.cv ? 'hire' : 'experience',
    linkedin: 'hire',
    github: 'hire',
    roles: 'experience',
  };

  const history: string[] = [];
  let recall = 0;

  function run(raw: string): void {
    const text = raw.trim();
    if (!text) return;
    const [first = '', argument = ''] = text.split(/\s+/);
    const name = first.toLowerCase().replace(/^\.\//, '');
    history.push(text);
    recall = history.length;
    const echo = name === 'clear' ? null : print(`<span class="kw">$</span> ${escapeHtml(text)}`, 'in');
    answer(name, argument);
    // Show a long answer from its first line, not its last.
    if (echo) out!.scrollTop = echo.offsetTop - out!.offsetTop - 6;
  }

  function answer(name: string, argument: string): void {
    if ((name === 'open' || name === 'cat' || name === 'cd') && !argument) {
      print(`usage: ${escapeHtml(name)} <em>file</em>, e.g. ${escapeHtml(name)} skills.yml`);
    } else if (name === 'open' || name === 'cat' || name === 'cd') {
      const file = findFile(argument);
      if (file) {
        print(`opening ${link(file)}`);
        window.setTimeout(() => window.location.assign(file.href), 350);
      } else {
        print(`no such file: ${escapeHtml(argument)}. Try <b>ls</b>.`);
      }
    } else if (Object.hasOwn(aliases, name)) {
      commands[aliases[name]!]?.();
    } else if (Object.hasOwn(commands, name)) {
      commands[name]?.();
    } else {
      print(`command not found: ${escapeHtml(name)}. Try <b>help</b>.`);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });
  // Up and down step through earlier commands.
  input.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!step || !history.length) return;
    event.preventDefault();
    recall = Math.min(history.length, Math.max(0, recall + step));
    input.value = history[recall] ?? '';
  });
  for (const button of $$<HTMLButtonElement>('[data-cmd]')) {
    button.addEventListener('click', () => run(button.dataset.cmd ?? ''));
  }
  print(escapeHtml(site.contact.terminal.intro), 'dim');
}
