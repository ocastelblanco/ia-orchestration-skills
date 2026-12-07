#!/usr/bin/env node
/**
 * Validates references/checks.json against the pinned standards. Fails loudly when a
 * check cites an ASVS ID, Top 10 category or cheat sheet that does not exist, or a
 * rule/probe that is not implemented.
 *
 * Usage: node scripts/validate-catalog.mjs
 */

import { catalog, asvsKey, aisvsKey, isMain, LLM_VERSIONS } from './lib/catalog.mjs';
import { RULES } from './rules/index.mjs';
import { PROBES } from './live.mjs';

const TYPES = new Set(['auto', 'review', 'live']);
const SEVERITIES = new Set(['critical', 'high', 'medium', 'low']);
const SIGNALS = new Set(['pii', 'payments', 'custom_auth']);

export function validateCatalog() {
  const { checks, asvs, aisvs, agentic, top10, llmTop10, cheatsheets, manifest } = catalog();
  const errors = [];
  const ids = new Set();
  const slugs = new Set(cheatsheets.slugs);
  for (const c of checks) {
    const e = (msg) => errors.push(`${c.id}: ${msg}`);
    if (ids.has(c.id)) e('ID duplicado');
    ids.add(c.id);
    if (!TYPES.has(c.type)) e(`tipo inválido ${c.type}`);
    if (!SEVERITIES.has(c.severity)) e(`severidad inválida ${c.severity}`);
    if (![1, 2, 3].includes(c.level)) e(`nivel inválido ${c.level}`);
    if (!c.title) e('sin título');
    if (!top10.categories[c.top10]) e(`categoría Top 10 inexistente ${c.top10}`);
    if (c.llm_top10 !== undefined) {
      if (!Array.isArray(c.llm_top10) || !c.llm_top10.length) e('llm_top10 debe ser una lista no vacía');
      for (const k of c.llm_top10 || []) {
        const m = /^(LLM\d\d):(\d{4})$/.exec(k);
        if (!m) { e(`ID LLM Top 10 sin año o mal formado ${k} (usa LLM08:2026)`); continue; }
        if (!llmTop10[m[2]]) e(`edición del LLM Top 10 desconocida ${k}`);
        else if (!llmTop10[m[2]].categories[m[1]]) e(`categoría LLM Top 10 inexistente ${k}`);
      }
      for (const ver of LLM_VERSIONS) if (!(c.llm_top10 || []).some((k) => k.endsWith(`:${ver}`))) e(`llm_top10 sin categoría de la edición ${ver}`);
    } else if (c.id.startsWith('LLM-')) e('chequeo LLM-* sin llm_top10');
    if (c.agentic_top10 !== undefined) {
      if (!Array.isArray(c.agentic_top10) || !c.agentic_top10.length) e('agentic_top10 debe ser una lista no vacía');
      for (const k of c.agentic_top10 || []) {
        const m = /^(ASI\d\d):(\d{4})$/.exec(k);
        if (!m) e(`ID del Agentic Top 10 sin año o mal formado ${k} (usa ASI04:2026)`);
        else if (m[2] !== agentic.version || !agentic.categories[m[1]]) e(`categoría del Agentic Top 10 inexistente ${k}`);
      }
    } else if (c.id.startsWith('AGT-')) e('chequeo AGT-* sin agentic_top10');
    if (c.aisvs !== undefined) {
      const lv = [];
      for (const id of c.aisvs) {
        if (!/^v1\.01-C\d+\.\d+\.\d+$/.test(id)) { e(`formato AISVS inválido ${id}`); continue; }
        const req = aisvs.requirements[aisvsKey(id)];
        if (!req) e(`requisito AISVS inexistente ${id}`); else lv.push(req.level);
      }
      if (lv.length && c.level < Math.min(...lv) && !c.always) e(`nivel L${c.level} menor que el de sus requisitos AISVS (L${Math.min(...lv)})`);
    } else if (/^(LLM|AGT)-/.test(c.id)) e('chequeo de IA sin aisvs');
    if (!slugs.has(c.cheatsheet)) e(`cheat sheet inexistente ${c.cheatsheet}`);
    if (c.when && !SIGNALS.has(c.when)) e(`señal desconocida ${c.when}`);
    if (!c.facets?.length) e('sin facetas');
    for (const f of c.facets || []) if (!manifest.facets[f]) e(`faceta inexistente ${f}`);
    if (!Array.isArray(c.asvs)) e('asvs debe ser una lista');
    else if (!c.asvs.length && !c.asvs_gap) e('sin requisitos ASVS y sin asvs_gap: true');
    const levels = [];
    for (const id of c.asvs || []) {
      if (!/^v5\.0\.0-\d+\.\d+\.\d+$/.test(id)) { e(`formato ASVS inválido ${id}`); continue; }
      const req = asvs.requirements[asvsKey(id)];
      if (!req) e(`requisito ASVS inexistente ${id}`); else levels.push(req.level);
    }
    if (levels.length && c.level < Math.min(...levels) && !c.always) {
      e(`nivel L${c.level} menor que el de sus requisitos ASVS (L${Math.min(...levels)})`);
    }
    if (c.type === 'auto') {
      if (!c.rule) e('auto sin rule');
      else if (!c.rule.startsWith('tool:') && !RULES[c.rule]) e(`regla no implementada ${c.rule}`);
    }
    if (c.type === 'review' && (!c.verify || !c.look?.length)) e('review sin verify o look');
    if (c.type === 'live') {
      if (!c.probe) e('live sin probe');
      else if (c.probe !== 'aws' && !PROBES[c.probe]) e(`sonda no implementada ${c.probe}`);
      if (c.probe === 'aws' && !c.verify) e('chequeo AWS sin verify');
    }
  }
  for (const [name, f] of Object.entries(manifest.facets)) {
    for (const s of f.cheatsheets || []) if (!slugs.has(s)) errors.push(`faceta ${name}: cheat sheet inexistente ${s}`);
  }
  const asi = new Set(checks.flatMap((c) => c.agentic_top10 || []));
  for (const k of Object.keys(agentic.categories)) if (!asi.has(`${k}:${agentic.version}`)) errors.push(`Agentic Top 10 ${k}:${agentic.version} sin ningún chequeo`);
  // Every OWASP LLM Top 10 category must be covered by at least one check.
  const covered = new Set(checks.flatMap((c) => c.llm_top10 || []));
  for (const [ver, def] of Object.entries(llmTop10)) {
    for (const k of Object.keys(def.categories)) if (!covered.has(`${k}:${ver}`)) errors.push(`LLM Top 10 ${k}:${ver} sin ningún chequeo`);
  }
  return { errors, total: checks.length };
}

if (isMain(import.meta.url)) {
  const { errors, total } = validateCatalog();
  const { checks } = catalog();
  const by = (k) => Object.entries(checks.reduce((a, c) => ({ ...a, [c[k]]: (a[c[k]] || 0) + 1 }), {}))
    .map(([x, n]) => `${x}=${n}`).join(' ');
  console.log(`${total} chequeos · tipo: ${by('type')} · nivel: ${by('level')}`);
  if (errors.length) { console.error(errors.map((x) => `  ✗ ${x}`).join('\n')); process.exit(1); }
  console.log('  ✓ catálogo válido contra ASVS 5.0.0, Top 10:2025 y el índice de cheat sheets');
}
