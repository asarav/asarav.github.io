#!/usr/bin/env node
// Fail loudly when the generated service worker precaches a path the build does
// not contain. The whole point of the repair is that a stale entry must never
// degrade the offline shell silently.
//
//   node scripts/check-sw-shell.mjs [buildDir]
//
// The asset list comes from src/generated/shell-assets.json, written by
// scripts/build-assets.mjs from src/data/scripts.json, so this never has to
// re-parse the generated worker. It checks that every listed path exists in the
// build and that the worker actually precaches it.

import fs from 'node:fs';
import path from 'node:path';
import { routeFile } from './lib/build-tree.mjs';

const buildDir = path.resolve(process.argv[2] || 'dist');
const swPath = path.join(buildDir, 'sw.js');
const manifestPath = path.resolve('src/generated/shell-assets.json');

if (!fs.existsSync(swPath)) {
  console.error(`FAIL: ${path.relative(process.cwd(), swPath)} not found — the service worker was not generated.`);
  process.exit(1);
}

if (!fs.existsSync(manifestPath)) {
  console.error('FAIL: src/generated/shell-assets.json not found — run the build first.');
  process.exit(1);
}

const source = fs.readFileSync(swPath, 'utf8');

if (source.includes('{{')) {
  console.error('FAIL: sw.js still contains template syntax.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const shell = [...manifest.styles, ...manifest.scripts, ...manifest.files];

if (shell.length === 0) {
  console.error('FAIL: the shell manifest lists no assets.');
  process.exit(1);
}

const cacheMatch = source.match(/const CACHE_NAME = '([^']+)'/);
if (!cacheMatch || !/asarav-shell-\d{14}/.test(cacheMatch[1])) {
  console.error('FAIL: CACHE_NAME is not a per-build asarav-shell-<14digit> value.');
  process.exit(1);
}

// Keep the repair itself from silently regressing. Comments are stripped first so
// prose that names addAll()/skipWaiting() cannot trip the check.
const code = source.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const contract = [
  [/\baddAll\(/, true, 'install uses cache.addAll (must add one URL at a time)'],
  [/self\.addEventListener\('fetch'/, false, 'no fetch handler'],
  [/fetch\(event\.request\)\.then/, false, 'fetch handler is not network-first'],
  [/self\.skipWaiting\(/, true, 'skipWaiting() would swap the worker mid-session']
];
for (const [pattern, mustBeAbsent, message] of contract) {
  const present = pattern.test(code);
  if (mustBeAbsent ? present : !present) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
}

const missing = shell.filter((url) => !fs.existsSync(path.join(buildDir, routeFile(url))));
if (missing.length) {
  console.error(`FAIL: ${missing.length} precached path(s) missing from the build:`);
  for (const url of missing) console.error(`  ${url}`);
  process.exit(1);
}

const uncached = shell.filter((url) => !source.includes(`"${url}"`));
if (uncached.length) {
  console.error(`FAIL: ${uncached.length} manifest path(s) are not precached by dist/sw.js:`);
  for (const url of uncached) console.error(`  ${url}`);
  process.exit(1);
}

console.log(`PASS: ${shell.length} precached paths all exist (${cacheMatch[1]}) and are listed in dist/sw.js.`);
for (const url of shell) console.log(`  ${url}`);
