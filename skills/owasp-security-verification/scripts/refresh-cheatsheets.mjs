#!/usr/bin/env node
/**
 * Compares references/cheatsheets.json with the OWASP Cheat Sheet Series repository and, with
 * --write, regenerates the index. Fails (exit 1) when a cheat sheet cited by the catalog or by
 * a facet no longer exists upstream.
 *
 * Usage: node scripts/refresh-cheatsheets.mjs [--write] [--from-file lista.txt]
 *   --from-file  one slug per line instead of querying GitHub (offline use and tests).
 *
 * Source: https://github.com/OWASP/CheatSheetSeries/tree/master/cheatsheets (CC BY-SA 4.0).
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { catalog, parseArgs, isMain, SKILL_DIR } from './lib/catalog.mjs';

const API = 'https://api.github.com/repos/OWASP/CheatSheetSeries/contents/cheatsheets';
const SUFFIX = /_Cheat_Sheet\.md$/;

/** Pure comparison: what was added, what disappeared and which of the removed ones are still cited. */
export function diffSlugs(current, upstream, cited) {
  const cur = new Set(current), up = new Set(upstream);
  return {
    added: [...up].filter((s) => !cur.has(s)).sort(),
    removed: [...cur].filter((s) => !up.has(s)).sort(),
    brokenCitations: [...new Set(cited)].filter((s) => !up.has(s)).sort(),
  };
}

export function citedSlugs({ checks, manifest }) {
  return [...checks.map((c) => c.cheatsheet), ...Object.values(manifest.facets).flatMap((f) => f.cheatsheets || [])];
}

/** Same ordering as the index published by OWASP (case-insensitive). */
export const bySlug = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });

export async function fetchUpstream(fetchFn = fetch) {
  const res = await fetchFn(API, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'owasp-security-verification' } });
  if (!res.ok) throw new Error(`GitHub respondió ${res.status} al listar las cheat sheets`);
  const files = await res.json();
  return files.map((f) => f.name).filter((n) => SUFFIX.test(n)).map((n) => n.replace(SUFFIX, '')).sort(bySlug);
}

async function main() {
  const args = parseArgs();
  const cat = catalog();
  const upstream = args['from-file']
    ? readFileSync(args['from-file'], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean).sort(bySlug)
    : await fetchUpstream();
  const d = diffSlugs(cat.cheatsheets.slugs, upstream, citedSlugs(cat));
  console.log(`Índice local: ${cat.cheatsheets.slugs.length} · upstream: ${upstream.length}`);
  console.log(`  nuevas (${d.added.length}): ${d.added.join(', ') || '—'}`);
  console.log(`  eliminadas (${d.removed.length}): ${d.removed.join(', ') || '—'}`);
  if (d.brokenCitations.length) {
    console.error(`  ✗ citadas por el catálogo o las facetas y ya no existen: ${d.brokenCitations.join(', ')}`);
    process.exit(1);
  }
  if (args.write) {
    const next = { ...cat.cheatsheets, retrieved: new Date().toISOString().slice(0, 10), slugs: upstream };
    writeFileSync(join(SKILL_DIR, 'references', 'cheatsheets.json'), JSON.stringify(next, null, 1) + '\n');
    console.log('  ✓ references/cheatsheets.json actualizado');
  } else if (d.added.length || d.removed.length) console.log('  (usa --write para actualizar el índice)');
}

if (isMain(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
