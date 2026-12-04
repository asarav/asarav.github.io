import fs from 'node:fs';
import path from 'node:path';

const PAGES_DIR = path.join(process.cwd(), 'src', 'pages');
const ROUTE_EXT = '.astro';

/**
 * Routes that are deliberately kept out of a generated listing. The flags used
 * to live in each page as `export const sitemap = false;` and be discovered by
 * regex-scanning the source text; they are explicit here instead, so a new page
 * is included by default and opting out is a one-line, greppable decision.
 */
const FLAGS: Record<string, { sitemap?: boolean; precache?: boolean }> = {
  // A missing page is served at whatever URL was asked for, so it can never be
  // listed as a destination, and the offline shell has no reason to hold it.
  '404': { sitemap: false, precache: false },
  // 4.2 MB of markup is too heavy to fetch during the worker's install, and
  // the ledger has always been left out of the sitemap by design.
  consumption: { sitemap: false, precache: false }
};

export interface PageInfo {
  /** Route path in the site's trailing-slash style ('/' for the home page). */
  route: string;
  /** The file the route emits, used to order the sitemap like jekyll did. */
  file: string;
  sitemap: boolean;
  precache: boolean;
}

function walk(dir: string, base = ''): string[] {
  const found: string[] = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      found.push(...walk(path.join(dir, entry.name), rel));
      continue;
    }

    if (rel.endsWith(ROUTE_EXT)) found.push(rel);
  }

  return found;
}

/** Every page route the build emits, with what it opts into. */
export function pages(): PageInfo[] {
  return walk(PAGES_DIR)
    .map((rel) => {
      const name = rel.slice(0, -ROUTE_EXT.length);
      const isIndex = name === 'index' || name.endsWith('/index');
      const base = isIndex ? name.replace(/\/?index$/, '') : name;
      const route = base === '' ? '/' : `/${base}/`;
      const flags = FLAGS[base] ?? {};

      return {
        route,
        file: isIndex ? (base === '' ? 'index.html' : `${base}/index.html`) : `${name}/index.html`,
        sitemap: flags.sitemap ?? true,
        precache: flags.precache ?? true
      };
    })
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
}
