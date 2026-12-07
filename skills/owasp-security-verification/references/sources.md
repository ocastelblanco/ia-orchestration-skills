# Fuentes y versiones

Contenido de este directorio: **CC BY-SA 4.0** (ver [`LICENSE`](LICENSE)).

| Fuente | Versión fijada | Uso en la skill | Verificada |
|---|---|---|---|
| [OWASP ASVS](https://github.com/OWASP/ASVS/tree/v5.0.0/5.0/docs_en) | 5.0.0 (mayo 2025), export CSV oficial | Requisito verificable de cada chequeo (`asvs-5.0.0.json`, 345 requisitos: 70 L1, 183 L2, 92 L3). `asvs-drift.mjs` contra la versión preliminar del 2026-12-02: sin cambios de fondo | 2026-12-07 |
| [OWASP Top 10](https://top10.owasp.org/2025/) | 2025 | Clasificación de riesgo de cada hallazgo (`top10-2025.json`) y lectura de secciones OWASP declaradas con la versión 2021 | 2026-12-07 |
| [OWASP Top 10 for LLM Applications](https://genai.owasp.org/top-10-for-llm-applications-2026/) | 2026 (publicado el 2026-08-04; fuente canónica `2026/final/` del repositorio GenAI-LLM-Top10) y 2025 | Clasificación de los chequeos `LLM-*` (`llm-top10-2026.json` y `llm-top10-2025.json`, campo `llm_top10` con año). La edición del reporte sale de `profile.standards.llm_top10` (2026 por defecto) | 2026-12-07 |
| [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/top-10-for-agentic-applications-2026/) | 2026 (anunciado el 2025-12-09), ASI01 a ASI10 | Clasificación de los chequeos `AGT-*` (`agentic-top10-2026.json`, campo `agentic_top10`) | 2026-12-07 |
| [OWASP AISVS](https://github.com/OWASP/AISVS/tree/main/1.01/en) | 1.01 (octubre de 2026), 213 requisitos activos: 57 L1, 110 L2, 46 L3 | Requisito verificable de los chequeos `LLM-*` (`aisvs-1.01.json`, campo `aisvs`) | 2026-12-07 |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/) | 143 guías, consultado el 2026-12-07 | Guía de corrección enlazada desde cada chequeo | 2026-12-07 |

## Formato de IDs

- ASVS: `v5.0.0-<capítulo>.<sección>.<requisito>`, formato recomendado por el propio estándar. Ejemplo: `v5.0.0-1.2.4`.
- Top 10: `A05:2025`.
- LLM Top 10: `LLM08:2026` (siempre con año; la numeración cambió entre ediciones). No se confunden con los IDs de chequeo `LLM-01`…`LLM-10` de la skill.
- Agentic Top 10: `ASI04:2026` (también con año).
- AISVS: `v1.01-C9.2.1`, el formato que usa el propio estándar.
- Cheat sheet: slug del archivo, por ejemplo `Docker_Security` → `https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html`.

## Actualizar el índice de cheat sheets

```bash
node scripts/refresh-cheatsheets.mjs          # compara con el repositorio de OWASP; falla si una guía citada desapareció
node scripts/refresh-cheatsheets.mjs --write  # regenera references/cheatsheets.json
```

## Avisar de cambios en ASVS

```bash
node scripts/asvs-drift.mjs                 # compara el índice fijado con el release `latest` (versión preliminar de master)
node scripts/asvs-drift.mjs --tag v5.0.1_release   # o con un release concreto
```

Sale con código 1 si algún requisito citado por el catálogo cambió de texto, nivel o ID. No migra nada.

## Regenerar el índice de AISVS

AISVS no publica CSV: el índice sale de los capítulos en Markdown.

```bash
mkdir -p /tmp/aisvs && for f in $(gh api repos/OWASP/AISVS/contents/1.01/en --jq '.[].name' | grep '^0x10'); do gh api repos/OWASP/AISVS/contents/1.01/en/$f -H 'Accept: application/vnd.github.raw' > /tmp/aisvs/$f; done
node scripts/build-aisvs-index.mjs /tmp/aisvs 1.01   # 213 requisitos
node scripts/validate-catalog.mjs
```

## Regenerar el índice de ASVS

```bash
curl -sSLO "https://raw.githubusercontent.com/OWASP/ASVS/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.csv"
node scripts/build-asvs-index.mjs OWASP_Application_Security_Verification_Standard_5.0.0_en.csv
node scripts/validate-catalog.mjs   # comprueba que todo chequeo cite IDs existentes
```

Al cambiar de versión de ASVS, `validate-catalog.mjs` falla en cada chequeo que cite un ID que ya no exista. Así el desfase sale a la luz y no queda oculto.
