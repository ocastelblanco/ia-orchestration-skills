/** Loads the reference data (manifest, checks, ASVS, Top 10, cheat sheets) and small CLI helpers. */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

export const SKILL_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ref = (name) => JSON.parse(readFileSync(join(SKILL_DIR, 'references', name), 'utf8'));

let cache;
export function catalog() {
  if (cache) return cache;
  const asvs = ref('asvs-5.0.0.json');
  cache = {
    manifest: ref('manifest.json'),
    checks: ref('checks.json').checks,
    asvs,
    top10: ref('top10-2025.json'),
    llmTop10: { 2025: ref('llm-top10-2025.json'), 2026: ref('llm-top10-2026.json') },
    aisvs: ref('aisvs-1.01.json'),
    agentic: ref('agentic-top10-2026.json'),
    cheatsheets: ref('cheatsheets.json'),
  };
  return cache;
}

export const LLM_VERSIONS = ['2025', '2026'];
export const DEFAULT_LLM_VERSION = '2026';

/** LLM Top 10 edition used to report: `profile.standards.llm_top10`, or the latest published one. */
export function llmVersionOf(profile) {
  const v = String(profile?.standards?.llm_top10 ?? DEFAULT_LLM_VERSION);
  if (!LLM_VERSIONS.includes(v)) throw new Error(`standards.llm_top10 inválido: ${v} (usa ${LLM_VERSIONS.join(' o ')})`);
  return v;
}

/** Category IDs (`LLM08`) a check maps to in one edition; `llm_top10` stores them as `LLM08:2026`. */
export const llmCategories = (check, version) =>
  (check.llm_top10 || []).filter((id) => id.endsWith(`:${version}`)).map((id) => id.split(':')[0]);

/** `v1.01-C9.2.1` -> `9.2.1` */
export const aisvsKey = (id) => id.replace(/^v[\d.]+-C/, '');

export const cheatsheetUrl = (slug) =>
  `https://cheatsheetseries.owasp.org/cheatsheets/${slug}_Cheat_Sheet.html`;

/** `v5.0.0-1.2.4` -> `1.2.4` */
export const asvsKey = (id) => id.replace(/^v\d+\.\d+\.\d+-/, '');

/** Minimal `--flag value` / `--flag` parser. Positional args land in `_`; repeated flags become arrays. */
export function parseArgs(argv = process.argv.slice(2)) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { args._.push(a); continue; }
    const eq = a.indexOf('=');
    const k = eq === -1 ? a.slice(2) : a.slice(2, eq);
    const inline = eq === -1 ? undefined : a.slice(eq + 1);
    const v = inline !== undefined ? inline : argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    // Repeated flags (e.g. several --evidence) accumulate into an array.
    args[k] = k in args ? [].concat(args[k], v) : v;
  }
  return args;
}

export const isMain = (metaUrl) => process.argv[1] === fileURLToPath(metaUrl);
