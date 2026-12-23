import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://matthewbeardmore.com',
  // Opening a file should feel instant, so the next page is fetched when a link is pointed at.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // No Markdown is rendered, and the highlighter's inline styles would not pass the policy below.
  markdown: { syntaxHighlight: false },
  // Nothing on the site comes from anywhere else. Astro adds the hashes of its own scripts and styles.
  security: { csp: { directives: ["default-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'"] } },
});
