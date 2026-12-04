// Shared build-tree helpers for the gates. Each gate used to carry its own
// walk() (five copies) and its own route-to-file rule (three copies), so a
// path convention could drift between them.

import fs from 'node:fs';
import path from 'node:path';

/** Relative paths of every file under dir, with forward slashes, sorted. */
export function walkFiles(dir, base = '') {
  const found = [];

  for (const entry of fs.readdirSync(path.join(dir, base), { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...walkFiles(dir, rel));
    else found.push(rel);
  }

  return found.sort();
}

/** Files under dir with one of the given extensions. */
export function walkFilesWith(dir, extensions, base = '') {
  const suffixes = extensions.map((extension) => `.${extension.toLowerCase()}`);
  return walkFiles(dir, base).filter((rel) => suffixes.includes(path.extname(rel).toLowerCase()));
}

/** The file a root-relative route is served from in the build. */
export function routeFile(url) {
  if (url === '/') return 'index.html';
  if (url.endsWith('/')) return `${url.slice(1)}index.html`;
  return url.slice(1);
}
