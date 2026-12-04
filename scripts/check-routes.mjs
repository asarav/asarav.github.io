#!/usr/bin/env node
// Route gate. src/lib/pages.ts is the one scan that decides which pages exist,
// which of them the sitemap lists and which the service worker precaches, so
// this checks the built output against itself: every page the build emitted is
// in both listings (unless it opted out), and every listed route resolves.
//
//   node scripts/check-routes.mjs [buildDir]

import fs from 'node:fs';
import path from 'node:path';
import { walkFilesWith } from './lib/build-tree.mjs';

const buildDir = path.resolve(process.argv[2] || 'dist');
const sitemapPath = path.join(buildDir, 'sitemap.xml');
const swPath = path.join(buildDir, 'sw.js');

// Pages that are deliberately absent from the listings, with the reason. The
// flags themselves live in src/lib/pages.ts; this repeats them so the build can
// be checked without reading the source.
const EXCLUDED = [
  { route: '/404/', reason: 'served at whatever URL was missing, never a destination' },
  { route: '/consumption/', reason: '4.2 MB ledger, too heavy for the install step' }
];

function builtPages(dir) {
  return walkFilesWith(dir, ['html'])
    // The vendored Unity builds are exported output, not pages of this site.
    .filter((rel) => !rel.startsWith('assets/') && rel.endsWith('index.html'))
    .map((rel) => (rel === 'index.html' ? '/' : `/${rel.slice(0, -'/index.html'.length)}/`));
}

if (!fs.existsSync(sitemapPath)) {
  console.error('FAIL: dist/sitemap.xml not found — the sitemap was not generated.');
  process.exit(1);
}

if (!fs.existsSync(swPath)) {
  console.error('FAIL: dist/sw.js not found — the service worker was not generated.');
  process.exit(1);
}

const sitemap = fs.readFileSync(sitemapPath, 'utf8');
const worker = fs.readFileSync(swPath, 'utf8');
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/^https?:\/\/[^/]+/, '')));
const routes = builtPages(buildDir);
const isExcluded = (route) => EXCLUDED.some((entry) => entry.route === route);

const failures = [];

for (const route of routes) {
  if (isExcluded(route)) continue;
  if (!listed.has(route)) failures.push(`built page ${route} is missing from the sitemap`);
  if (!worker.includes(`"${route}"`)) failures.push(`built page ${route} is missing from the offline shell`);
}

for (const route of listed) {
  if (route.endsWith('.html')) continue;
  if (!routes.includes(route)) failures.push(`sitemap lists ${route}, which the build did not emit`);
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} route problem(s)`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`PASS: ${routes.length} emitted page(s) are listed in the sitemap and the offline shell, and every listed route resolves.`);
