import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../lib/url';
import { pages } from '../lib/pages';

export const prerender = true;

const PUBLIC_DIR = path.join(process.cwd(), 'public');

/**
 * One URL per real page. The page list comes from src/lib/pages.ts, which is
 * the same scan the service worker uses, so a page can never be in one listing
 * and missing from the other. Static .html files under public/ are listed too,
 * because the Jekyll sitemap plugin listed the verification file.
 */
function urls(): { loc: string; lastmod?: string }[] {
  // Pages are ordered by the file they emit (the home page sorts as
  // index.html, where jekyll-sitemap put it), then static .html files.
  const pageEntries = pages()
    .filter((page) => page.sitemap)
    .map((page) => ({ loc: `${SITE}${page.route}` }));

  const statics = fs
    .readdirSync(PUBLIC_DIR)
    .filter((f) => f.endsWith('.html'))
    .sort()
    .map((file) => ({
      loc: `${SITE}/${file}`,
      lastmod: fs.statSync(path.join(PUBLIC_DIR, file)).mtime.toISOString()
    }));

  return [...pageEntries, ...statics];
}

export function GET() {
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd" xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls().flatMap(({ loc, lastmod }) => [
      '<url>',
      `<loc>${loc}</loc>`,
      ...(lastmod ? [`<lastmod>${lastmod}</lastmod>`] : []),
      '</url>'
    ]),
    '</urlset>',
    ''
  ].join('\n');

  return new Response(body, {
    headers: { 'content-type': 'application/xml; charset=utf-8' }
  });
}
