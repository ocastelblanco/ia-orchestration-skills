#!/usr/bin/env node
/**
 * Builds references/aisvs-<version>.json from the AISVS Markdown chapters.
 * Usage: node scripts/build-aisvs-index.mjs <dir-with-0x10-C*.md> [version]
 *
 * AISVS publishes no CSV: each chapter is a Markdown file with `## C10.1 Section` headings and
 * `| **10.1.1** | **Verify that** … | 1 |` rows. Removed requirements keep their ID as a placeholder
 * ("Requirement removed.") and are skipped here.
 *
 * Source: https://github.com/OWASP/AISVS/tree/main/1.01/en (CC BY-SA 4.0).
 */

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

/** One chapter's Markdown -> { chapter: [id, title], requirements: { '10.1.1': { level, section, text } } } */
export function parseChapter(md) {
  const title = md.match(/^#\s+C(\d+)\s+(.+)$/m);
  if (!title) throw new Error('capítulo sin encabezado "# C<n> <título>"');
  const requirements = {};
  let section = '';
  for (const line of md.split('\n')) {
    const h = line.match(/^##\s+C\d+\.\d+\s+(.+?)\s*$/);
    if (h) { section = h[1]; continue; }
    const r = line.match(/^\|\s*\*\*(\d+\.\d+\.\d+)\*\*\s*\|\s*(.+?)\s*\|\s*([123])?\s*\|\s*$/);
    if (!r) continue;
    if (/requirement removed/i.test(r[2])) continue;
    requirements[r[1]] = { level: Number(r[3]), section, text: r[2].replace(/^\*\*Verify that\*\*\s*/, '').replace(/\s+/g, ' ') };
  }
  return { chapter: [title[1], title[2].trim()], requirements };
}

export function indexFromChapters(files, version) {
  const chapters = {}, requirements = {};
  for (const md of files) {
    const c = parseChapter(md);
    chapters[c.chapter[0]] = c.chapter[1];
    Object.assign(requirements, c.requirements);
  }
  return {
    standard: 'OWASP AISVS', version,
    id_format: `v${version}-C<capítulo>.<sección>.<requisito>`,
    source: 'https://github.com/OWASP/AISVS/tree/main/1.01/en',
    license: 'CC BY-SA 4.0',
    chapters, requirements,
  };
}

function main() {
  const dir = process.argv[2];
  const version = process.argv[3] || '1.01';
  if (!dir) { console.error('Usage: build-aisvs-index.mjs <dir> [version]'); process.exit(2); }
  const files = readdirSync(dir).filter((f) => /^0x10-C\d+/.test(f)).sort().map((f) => readFileSync(join(dir, f), 'utf8'));
  const out = indexFromChapters(files, version);
  const dest = join(here, '..', 'references', `aisvs-${version}.json`);
  writeFileSync(dest, JSON.stringify(out, null, 1) + '\n');
  const lv = (n) => Object.values(out.requirements).filter((r) => r.level === n).length;
  console.log(`${Object.keys(out.requirements).length} requisitos (L1 ${lv(1)}, L2 ${lv(2)}, L3 ${lv(3)}) -> ${dest}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
