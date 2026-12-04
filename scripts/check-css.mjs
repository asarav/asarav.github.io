#!/usr/bin/env node
// CSS gate. The shipped stylesheets are minified, so a byte comparison against
// the unminified source is meaningless. This checks what actually matters:
//
//   1. dist/assets/css/**.css is exactly the minified build of src/styles, so a
//      stale build or a dropped rule fails loudly;
//   2. every selector, media query, property and value still matches the
//      checked-in snapshot of the compiled source, so a change to what ships is
//      always deliberate and reviewed with it.
//
//   node scripts/check-css.mjs dist              # check the build
//   node scripts/check-css.mjs --snapshot        # record the current output
//
// The snapshot replaced the Jekyll-era `.shots/build-base` tree, which could no
// longer be reproduced (the Ruby build is gone). Each sheet is stored expanded,
// so a diff shows the rule that actually changed.

import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';
import { transform } from 'lightningcss';

const args = process.argv.slice(2);
const snapshotMode = args.includes('--snapshot');
const buildDir = args.find((arg) => !arg.startsWith('--')) || 'dist';
const root = process.cwd();
const styleDir = path.join(root, 'src/styles');
const loadPaths = [path.join(styleDir, 'partials')];
const baselineDir = path.join(root, 'scripts/baselines/css');

const sheets = [
  { name: 'main.css', from: path.join(styleDir, 'main.scss') },
  ...fs
    .readdirSync(path.join(styleDir, 'pages'))
    .filter((entry) => entry.endsWith('.scss'))
    .sort()
    .map((entry) => ({
      name: `pages/${entry.replace(/\.scss$/, '.css')}`,
      from: path.join(styleDir, 'pages', entry)
    }))
];

// Flatten a stylesheet into `media|selector -> {property: value}`, keeping the
// media query so a rule cannot silently move between breakpoints.
function declarations(css) {
  // The snapshot is a tracked text file, so git may check it out with CRLF
  // (core.autocrlf) while Sass always emits LF. Normalise both sides so the
  // gate compares declarations rather than the checkout's line endings.
  css = css.replace(/\r\n?/g, '\n');
  const map = new Map();
  function add(selector, body, media) {
    const key = `${media}|${selector.trim()}`;
    const props = map.get(key) || new Map();
    for (const declaration of body.split(';')) {
      const index = declaration.indexOf(':');
      if (index < 0) continue;
      props.set(declaration.slice(0, index).trim(), declaration.slice(index + 1).trim());
    }
    map.set(key, props);
  }
  function parse(text, media) {
    let buffer = '';
    let depth = 0;
    for (const character of text) {
      buffer += character;
      if (character === '{') depth++;
      else if (character === '}') {
        depth--;
        if (depth === 0) {
          const prelude = buffer.slice(0, buffer.indexOf('{')).trim();
          const body = buffer.slice(buffer.indexOf('{') + 1, buffer.lastIndexOf('}'));
          if (prelude.startsWith('@media')) parse(body, prelude);
          // @font-face carries declarations and is compared like a rule; other
          // at-rules (keyframes, view-transition) are covered by the visual pass.
          else if (!prelude.startsWith('@') || prelude.startsWith('@font-face')) add(prelude, body.replace(/\/\*[\s\S]*?\*\//g, ''), media);
          buffer = '';
        }
      }
    }
  }
  parse(css.replace(/\/\*[\s\S]*?\*\//g, ''), '');
  return map;
}

const failures = [];
let shippedBytes = 0;

if (snapshotMode) {
  fs.mkdirSync(baselineDir, { recursive: true });
  for (const sheet of sheets) {
    const expanded = sass.compile(sheet.from, { loadPaths, style: 'expanded', sourceMap: false }).css;
    const to = path.join(baselineDir, sheet.name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, expanded);
  }
  console.log(`Wrote ${sheets.length} stylesheets to scripts/baselines/css (the compiled source, expanded).`);
  process.exit(0);
}

if (!fs.existsSync(baselineDir)) {
  console.error('FAIL: scripts/baselines/css is missing — run `node scripts/check-css.mjs --snapshot` and review the result.');
  process.exit(1);
}

for (const sheet of sheets) {
  const expanded = sass.compile(sheet.from, { loadPaths, style: 'expanded', sourceMap: false }).css;
  const minified = transform({ filename: sheet.name, code: Buffer.from(expanded), minify: true }).code.toString();
  const shippedPath = path.join(root, buildDir, 'assets/css', sheet.name);

  if (!fs.existsSync(shippedPath)) {
    failures.push(`${sheet.name} missing from ${buildDir}/assets/css`);
    continue;
  }

  const shipped = fs.readFileSync(shippedPath, 'utf8');
  shippedBytes += Buffer.byteLength(shipped);

  if (shipped !== minified) {
    failures.push(`${sheet.name} in ${buildDir} is not the minified build of src/styles (stale build?)`);
  }

  const baselinePath = path.join(baselineDir, sheet.name);

  if (!fs.existsSync(baselinePath)) {
    failures.push(`${sheet.name} has no snapshot in scripts/baselines/css`);
    continue;
  }

  const baseline = declarations(fs.readFileSync(baselinePath, 'utf8'));
  const current = declarations(expanded);

  for (const [key, props] of baseline) {
    const selector = key.slice(key.indexOf('|') + 1);

    if (!current.has(key)) {
      failures.push(`${sheet.name}: rule removed without updating the snapshot: ${key.slice(0, 100)}`);
      continue;
    }

    const now = current.get(key);

    for (const [property, value] of props) {
      if (!now.has(property)) {
        failures.push(`${sheet.name}: ${selector} lost ${property}`);
        continue;
      }

      if (now.get(property) !== value) {
        failures.push(`${sheet.name}: ${selector} ${property} is "${now.get(property)}", the snapshot has "${value}"`);
      }
    }

    for (const property of now.keys()) {
      if (props.has(property)) continue;
      failures.push(`${sheet.name}: ${selector} gained ${property}: ${now.get(property)}`);
    }
  }

  for (const key of current.keys()) {
    if (baseline.has(key)) continue;
    failures.push(`${sheet.name}: new rule: ${key.slice(0, 100)}`);
  }
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} CSS problem(s)`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('Run `node scripts/check-css.mjs --snapshot` only when every change above is intended, and review the diff.');
  process.exit(1);
}

console.log(`PASS: ${sheets.length} stylesheets match src/styles and the checked-in snapshot (${shippedBytes} bytes shipped).`);
