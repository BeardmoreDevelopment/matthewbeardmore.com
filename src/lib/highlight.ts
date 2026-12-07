// A tiny build-time syntax highlighter. It turns one line of code into spans whose
// classes (c s a n k t f p) are coloured by the syntax palette in src/styles/global.css.
import type { SnippetLang } from '../data/snippets';

type Rule = [cls: string, pattern: RegExp];

const RULES: Record<SnippetLang | 'json', Rule[]> = {
  apex: [
    ['c', /\/\/.*/y],
    ['s', /'(?:\\.|[^'\\])*'/y],
    ['a', /@\w+/y],
    ['n', /\b\d+\b/y],
    ['k', /\b(?:public|private|global|static|final|class|implements|extends|with|without|inherited|sharing|return|new|if|else|for|void|null|true|false|this|SELECT|FROM|WHERE|AND|WITH|USER_MODE)\b/y],
    ['t', /\b[A-Z]\w*\b/y],
    ['f', /\b[a-z_]\w*(?=\()/y],
    ['p', /[{}()[\];,.<>=!+\-*:&|?]+/y],
  ],
  js: [
    ['c', /\/\/.*/y],
    ['s', /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/y],
    ['a', /@\w+/y],
    ['n', /\b\d+\b/y],
    ['k', /\b(?:import|from|export|default|class|extends|const|let|return|this|new|if|else)\b/y],
    ['t', /\b[A-Z]\w*\b/y],
    ['f', /\b[a-z_]\w*(?=\()/y],
    ['p', /[{}()[\];,.<>=!+\-*:&|?$]+/y],
  ],
  html: [
    ['k', /<\/?[\w-]+/y],
    ['s', /"[^"]*"/y],
    ['t', /\{[^}]*\}/y],
    ['a', /[\w:-]+(?==)/y],
    ['p', /\/?>|=/y],
  ],
  python: [
    ['c', /#.*/y],
    ['s', /'(?:\\.|[^'\\])*'/y],
    ['a', /@[\w.]+/y],
    ['n', /\b\d+\b/y],
    ['k', /\b(?:from|import|def|return|try|except|as|if|else|None|True|False)\b/y],
    ['t', /\b[A-Z]\w*\b/y],
    ['f', /\b[a-z_]\w*(?=\()/y],
    ['p', /[{}()[\];,.<>=!+\-*:&|?]+/y],
  ],
  sh: [
    ['c', /#.*/y],
    ['s', /"(?:\\.|[^"\\])*"/y],
    ['k', /\b(?:readonly|echo|exit|tree|git|log|cat)\b/y],
    ['t', /\$\w+|\$\{[^}]*\}/y],
    ['n', /\b\d+\b/y],
    ['p', /[=|&;<>()-]+/y],
  ],
  yaml: [
    ['c', /---|#.*/y],
    ['t', /[\w-]+(?=:)/y],
    ['p', /[:-]/y],
    ['s', /(?<=: ).+/y],
  ],
  json: [
    ['t', /"[^"]*"(?=:)/y],
    ['s', /"[^"]*"/y],
    ['p', /[{}:,]/y],
  ],
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);

/** Highlight one line. Returns HTML. */
export function highlightLine(line: string, lang: keyof typeof RULES): string {
  const rules = RULES[lang];
  let out = '';
  let plain = '';
  let i = 0;
  const flush = () => {
    if (plain) out += escapeHtml(plain);
    plain = '';
  };
  while (i < line.length) {
    let hit = false;
    for (const [cls, pattern] of rules) {
      pattern.lastIndex = i;
      const match = pattern.exec(line);
      if (match && match[0].length) {
        flush();
        out += `<span class="${cls}">${escapeHtml(match[0])}</span>`;
        i += match[0].length;
        hit = true;
        break;
      }
    }
    if (!hit) plain += line[i++];
  }
  flush();
  return out;
}

/** Highlight a block: one numbered `.l` line per source line, ready for a <pre>. */
export function highlightBlock(code: string, lang: keyof typeof RULES): string {
  return code
    .replace(/^\n|\n$/g, '')
    .split('\n')
    .map((line) => `<span class="l">${highlightLine(line, lang) || ' '}</span>`)
    .join('');
}
