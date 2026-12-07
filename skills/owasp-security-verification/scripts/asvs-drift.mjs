#!/usr/bin/env node
/**
 * Early warning for ASVS changes: compares the pinned index (references/asvs-5.0.0.json) with a
 * newer ASVS CSV export and lists which requirements cited by the catalog changed level, text or
 * ID. It migrates nothing: it only says what a move to a newer ASVS would touch.
 *
 * Usage: node scripts/asvs-drift.mjs [--csv archivo.csv] [--tag latest] [--json]
 *   Without --csv it downloads the CSV from the GitHub release `--tag` (default `latest`, the
 *   bleeding-edge build of master: preview only, not a stable release).
 *
 * Source: https://github.com/OWASP/ASVS/releases (CC BY-SA 4.0).
 */

import { readFileSync } from 'node:fs';
import { catalog, asvsKey, parseArgs, isMain } from './lib/catalog.mjs';
import { indexFromCsv } from './build-asvs-index.mjs';

const norm = (t) => t.replace(/\s+/g, ' ').trim();
/** Wording that only differs in case or hyphenation (`re-authentication`) is editorial, not a change of requirement. */
const canon = (t) => norm(t).toLowerCase().replace(/-/g, '');
const UA = { 'user-agent': 'owasp-security-verification' };

/** Pure comparison of the requirements the catalog cites. */
export function driftReport(pinned, next, checks) {
  const users = {};
  for (const c of checks) for (const id of c.asvs || []) (users[asvsKey(id)] ||= []).push(c.id);
  const changes = [];
  const cosmetic = [];
  for (const [key, checksUsing] of Object.entries(users)) {
    const a = pinned[key], b = next[key];
    if (!a) continue;
    if (!b) { changes.push({ id: key, kind: 'removed', checks: checksUsing }); continue; }
    if (a.level !== b.level) changes.push({ id: key, kind: 'level', from: a.level, to: b.level, checks: checksUsing });
    if (norm(a.text) !== norm(b.text)) {
      (canon(a.text) === canon(b.text) ? cosmetic : changes).push({ id: key, kind: 'text', from: a.text, to: b.text, checks: checksUsing });
    }
  }
  const added = Object.keys(next).filter((k) => !pinned[k]).sort();
  const removedAny = Object.keys(pinned).filter((k) => !next[k]).sort();
  return { changes, cosmetic, added, removedAny, citedTotal: Object.keys(users).length };
}

export async function downloadCsv(tag = 'latest', fetchFn = fetch) {
  const rel = await fetchFn(`https://api.github.com/repos/OWASP/ASVS/releases/tags/${tag}`, { headers: { accept: 'application/vnd.github+json', ...UA } });
  if (!rel.ok) throw new Error(`GitHub respondió ${rel.status} para el release ${tag}`);
  const json = await rel.json();
  const asset = (json.assets || []).find((a) => /\.csv$/.test(a.name) && !/legacy/.test(a.name));
  if (!asset) throw new Error(`El release ${tag} no trae un CSV`);
  const res = await fetchFn(asset.browser_download_url, { headers: UA });
  if (!res.ok) throw new Error(`No se pudo descargar ${asset.name} (${res.status})`);
  return { text: await res.text(), name: asset.name, published: json.published_at, body: json.body || '' };
}

async function main() {
  const args = parseArgs();
  const cat = catalog();
  let text, label;
  if (args.csv) { text = readFileSync(args.csv, 'utf8'); label = args.csv; }
  else {
    const d = await downloadCsv(args.tag || 'latest');
    text = d.text; label = `release ${args.tag || 'latest'} (${d.name}, ${d.published?.slice(0, 10)})`;
  }
  const next = indexFromCsv(text).requirements;
  const r = driftReport(cat.asvs.requirements, next, cat.checks);
  if (args.json) { console.log(JSON.stringify(r, null, 1)); process.exit(r.changes.length ? 1 : 0); }
  console.log(`ASVS ${cat.asvs.version} fijada vs ${label}`);
  console.log(`  requisitos: ${Object.keys(cat.asvs.requirements).length} fijados · ${Object.keys(next).length} en la comparada · ${r.citedTotal} citados por el catálogo`);
  console.log(`  nuevos en la comparada: ${r.added.length} · ausentes en la comparada: ${r.removedAny.length}`);
  if (r.cosmetic.length) console.log(`  · ${r.cosmetic.length} requisitos citados solo cambiaron de redacción (guiones o mayúsculas): ${r.cosmetic.map((c) => c.id).join(', ')}`);
  if (!r.changes.length) { console.log('  ✓ ningún requisito citado cambió de texto, nivel o ID'); return; }
  for (const c of r.changes) {
    const what = c.kind === 'removed' ? 'ya no existe' : c.kind === 'level' ? `nivel L${c.from} → L${c.to}` : 'cambió el texto';
    console.log(`  ✗ ${c.id} (${what}) · chequeos: ${c.checks.join(', ')}`);
  }
  console.log(`  ${r.changes.length} cambios en requisitos citados. Revisa esos chequeos antes de migrar a la nueva versión.`);
  process.exit(1);
}

if (isMain(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(2); });
