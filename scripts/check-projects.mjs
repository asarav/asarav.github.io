#!/usr/bin/env node
// Project list gate. public/projects.json is the one machine-readable index of
// the projects, so this checks that the write-up's section anchors and the
// counts quoted to agents in public/llms.txt still agree with it.
//
//   node scripts/check-projects.mjs

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const indexPath = path.join(root, 'public/projects.json');
const pagePath = path.join(root, 'src/pages/projects.astro');
const llmsPath = path.join(root, 'public/llms.txt');

const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
const page = fs.readFileSync(pagePath, 'utf8');
const llms = fs.readFileSync(llmsPath, 'utf8');

const failures = [];
const anchors = [...page.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);
const ids = index.projects.map((project) => project.id);

if (index.count !== index.projects.length) {
  failures.push(`projects.json says ${index.count} projects but lists ${index.projects.length}`);
}

for (const id of ids) {
  if (!anchors.includes(id)) failures.push(`projects.json lists "${id}", but /projects/ has no section with that id`);
}

for (const anchor of anchors) {
  if (!ids.includes(anchor)) failures.push(`/projects/ has a section "${anchor}" that projects.json does not list`);
}

for (const project of index.projects) {
  if (!new RegExp(`\\.github\\.io/projects/#${project.id}$`).test(project.url)) {
    failures.push(`"${project.id}" links to ${project.url}, not its own section anchor`);
  }
}

// public/llms.txt quotes the project count in prose; every figure must be the
// one the index records, so the two cannot drift apart again.
for (const match of llms.matchAll(/\b(\d+) (?:software, research, and course projects|projects)\b/g)) {
  if (Number(match[1]) !== index.count) {
    failures.push(`llms.txt says ${match[1]} projects, projects.json records ${index.count}`);
  }
}

if (/Jekyll/.test(llms)) {
  failures.push('llms.txt still describes the site as Jekyll-built');
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} project list problem(s)`);
  for (const failure of failures) console.error(`  ${failure}`);
  process.exit(1);
}

console.log(`PASS: ${ids.length} projects are listed in projects.json, anchored on /projects/, and counted in llms.txt.`);
