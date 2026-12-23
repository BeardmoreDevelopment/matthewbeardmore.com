// Every page of the site, for search engines. The list comes from the file tree.
import type { APIRoute } from 'astro';
import { allFiles } from '../lib/files';

export const GET: APIRoute = ({ site }) => {
  const urls = allFiles.map((file) => `  <url><loc>${new URL(file.href, site).href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
};
