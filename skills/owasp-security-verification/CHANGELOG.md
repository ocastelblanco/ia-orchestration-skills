# Changelog: `owasp-security-verification`

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). La skill usa versionado semántico:

- **mayor:** cambia el esquema del catálogo, del perfil o del SARIF;
- **menor:** chequeos o fuentes nuevas;
- **parche:** correcciones.

Cada versión explica **qué cambia para los proyectos que tienen la skill instalada** y qué hay que hacer al reemplazarla. El plan de la versión 2.0.0 está en [`MIGRATION-2026.md`](MIGRATION-2026.md).

## Proyectos que usan la skill

Estado al 2026-12-07, **después** de reemplazar la skill por la **2.0.0** en todos los proyectos. Hasta ese día las copias instaladas eran la 1.1.0.

| Proyecto | Ruta local | Perfil `.owasp/` | Facetas (confirmadas o detectadas) |
|---|---|---|---|
| letiende.co | `LeTiende/letiende.co/letiende.co` | no | baseline, angular-spa, node-backend, serverless-aws, iac, ci-cd |
| Babel (Melquíades) | `LeTiende/letiende.co/babel` | **sí**, L2 con resultados e historial | baseline, angular-spa, node-backend, serverless-aws, firebase, iac, ci-cd, **llm-integration** (activada a mano) |
| Ágora | `LeTiende/letiende.co/agora` | **sí**, L2 | baseline, angular-spa, node-backend, serverless-aws, firebase, iac, ci-cd |
| Comandante | `LeTiende/letiende.co/comandante` | no | baseline, angular-spa, node-backend, firebase, ci-cd |
| ConectaTech | `ConectaTech/conectatech.co` | no | baseline, angular-spa, node-backend, serverless-aws, php-app, iac |
| SGCD | `LeTiende/letiende.co/flujo-n8n` | **sí**, L2 con resultados e historial (`serverless-aws` desactivada) | baseline, node-backend, supabase, **llm-integration** (detectada por las llamadas HTTP a la API de Gemini desde sus flujos y scripts; no tiene nodos LangChain ni agentes), containers, automation-lowcode, ci-cd |
| aula-virtual (BASC-Antioquia) | `BASC-Antioquia/aula-virtual` | no | proyecto futuro, aún sin código: no hay facetas que detectar. El primer `profile` las propondrá cuando exista el stack |

---

## [2.0.0]: 2026-12-07

Migración a los estándares OWASP 2026 (plan y decisiones en [`MIGRATION-2026.md`](MIGRATION-2026.md)). Cambia el esquema, por eso es una versión mayor.

### Cambios que rompen compatibilidad

- **IDs del LLM Top 10 con año**. `llm_top10` pasa de `["LLM08"]` a `["LLM08:2025", "LLM09:2026"]`. En 2026 se renumeró la lista; por ejemplo, `LLM03` dejó de ser Supply Chain y ahora es Excessive Agency.
- **La edición por defecto es el LLM Top 10 2026.** Los perfiles anteriores se siguen leyendo sin cambios y pasan a reportar 2026. Para conservar la numeración de 2025 en el reporte: `node scripts/profile.mjs confirm --root <p> --llm-top10 2025` (guarda `"standards": { "llm_top10": "2025" }` en `profile.json`).
- **Etiquetas SARIF:** `OWASP-LLM-LLM08:2025` pasa a `OWASP-LLM08:2026` (o `:2025` si el perfil lo fija), y se agregan las etiquetas `v1.01-Cx.y.z` de AISVS. Los chequeos `AGT-*` llevan además `OWASP-ASI0x:2026`.
- **`results.json`:** `meta.standards` suma `llm_top10` y `aisvs`. Los `results.json` e historiales anteriores se conservan y siguen siendo legibles.

### Agregado

- **LLM Top 10 2026** (publicado el 2026-08-04, `references/llm-top10-2026.json`), además de la edición 2025. El validador exige que las 10 categorías de **cada** edición tengan chequeo.
- **OWASP AISVS 1.01** (213 requisitos activos) como estándar verificable de los chequeos `LLM-*`: campo `aisvs` (`v1.01-C9.2.1`), índice `references/aisvs-1.01.json` y `scripts/build-aisvs-index.mjs`. El reporte lista los requisitos AISVS de cada falla. ASVS sigue citándose donde aplica (`asvs_gap` se mantiene en LLM-01, 03, 08 y 09, porque ASVS no tiene requisito equivalente).
- `profile.mjs confirm --llm-top10 2025|2026` para elegir la edición del reporte.
- **Faceta `ai-agents`** con el **Agentic Top 10 2026** (ASI01–ASI10): `references/agentic-top10-2026.json`, campo `agentic_top10` (`ASI04:2026`) y 10 chequeos `AGT-01` a `AGT-10`, cada uno con sus requisitos AISVS (C8, C9, C10 y C12).
  - **Automáticos (2):** AGT-04 falla con servidores MCP lanzados sin versión fijada (`npx -y paquete`, `@latest`, `uvx paquete`); AGT-05 falla con un nodo `executeCommand` en un flujo con agente y deja para revisión `exec`, `eval` o `subprocess` en archivos que definen herramientas.
  - **De revisión (8):** objetivo del agente, permisos de cada herramienta, identidad y delegación, memoria, comunicación entre agentes, cuotas y corte de emergencia, aprobación humana con parámetros reales, y auditoría con interruptor.
  - **Detección:** SDK de MCP o `.mcp.json`, LangGraph, CrewAI, OpenAI Agents, Claude Agent SDK, nodos agente y de herramientas de n8n, y *function calling* (`tool_choice`, `functionDeclarations`). Un chatbot sin herramientas no la activa.
  - El reporte suma la tabla **OWASP Agentic Top 10:2026**, y el SARIF las etiquetas `OWASP-ASI0x:2026`.
- `scripts/refresh-cheatsheets.mjs` y `scripts/asvs-drift.mjs`, para detectar cuándo cambian las fuentes.
- Índice de cheat sheets con 143 guías (6 nuevas). Los enlaces de corrección cambian en:
  - BASE-15 (CORS): pasa de `HTTP_Headers` a `CORS_Security`.
  - PHP-02 (`include` dinámico): pasa de `File_Upload` a `Path_Traversal_Prevention`.
  - Las facetas `containers`, `python-web` y `php-app` suman `HTTP_Request_Smuggling_Prevention`, `Server_Side_Document_and_Media_Rendering` y `Path_Traversal_Prevention` como lectura de apoyo.
- `validate-catalog.mjs` también comprueba que las cheat sheets de cada faceta existan en el índice.

### Cambiado

- La detección de `llm-integration` también busca los hosts de API de LLM (Gemini, OpenAI, Anthropic, Bedrock, Mistral, Cohere, Ollama) en el código (`*.ts`, `*.js`, `*.mjs`, `*.py`, `*.php`), no solo en JSON. Con eso, Babel queda detectado sin activarlo a mano.
- LLM-06 pasa de "System Prompt Leakage" a **Hidden Context Exposure** (LLM08:2026). Ahora revisa también las instrucciones del desarrollador, las políticas recuperadas por RAG y los esquemas de herramientas, y asume que ese contexto puede extraerse.
- LLM-01 (instrucciones ocultas en imágenes o audio), LLM-02 (código generado sin revisión y destinos como terminales o URLs que se cargan solas), LLM-05 (limitar tokens y costo, no solo peticiones) y LLM-08 (ajuste fino con datos de usuarios) amplían lo que revisan según el alcance de 2026. LLM-07, que es automático, no cambia: *slopsquatting* y artefactos de modelo sin verificar no se detectan con reglas estáticas.

### Impacto por proyecto

| Proyecto | Qué verá |
|---|---|
| **Babel (Melquíades)** | Junto con SGCD, es el que más cambia. Las categorías LLM del reporte se renumeran a 2026 y cada falla LLM lista sus requisitos AISVS. La faceta `llm-integration` se detecta sola (antes había que activarla a mano). LLM-06 se revisa con el alcance ampliado. Además activa la faceta `ai-agents` (la detecta por *function calling* en `gemini.ts` y en los scripts de verificación de herramientas) y abre una cola nueva de `AGT-01` a `AGT-10`: dos automáticos que hoy pasan o no aplican (sin MCP ni shell en las herramientas) y ocho de revisión. Si había code scanning, las etiquetas SARIF cambian. |
| **Ágora** | Sin cambios de chequeos: no tiene LLM ni agentes. Solo cambian los enlaces de corrección (BASE-15) y se agregan los scripts de mantenimiento. Mientras no tenga integración con LLM, no recibe chequeos nuevos. |
| **letiende.co, Comandante** | Igual que Ágora. Sin perfil previo, el primer uso empieza con `profile`. |
| **ConectaTech** | Igual que Ágora, más el enlace nuevo de PHP-02 (`Path_Traversal_Prevention`) por la faceta `php-app`. |
| **SGCD** | Sus flujos de n8n llaman a Gemini por HTTP, así que ya activan `llm-integration` (no tienen nodos LangChain). **No activa `ai-agents`**: no hay nodos agente ni *function calling*. Las categorías LLM del reporte se renumeran a 2026. Ya tiene perfil confirmado, así que basta con correr `verify`. Si algún día incorpora un nodo agente o un servidor MCP, `verify` lo detecta y suma los chequeos `AGT-*`. |

---

## [1.1.0]: 2026-12-07

PR #6. Instalada en los proyectos al 2026-12-07.

### Agregado

- Cobertura completa del **OWASP Top 10 for LLM Applications 2025**:
  - catálogo `references/llm-top10-2025.json`;
  - campo `llm_top10` en los chequeos `LLM-*`;
  - el validador exige que las 10 categorías tengan chequeo.
- Chequeos nuevos de la faceta `llm-integration`:
  - LLM-06: prompt de sistema sin secretos (LLM07:2025).
  - LLM-07: carga segura de modelos (LLM03:2025). Es **automático** y usa la regla `llm-model-supply-chain`: falla con `trust_remote_code=True` y deja para revisión `torch.load` sin `weights_only=True`, pickle o joblib, `from_pretrained` sin `revision` y los alias `latest`.
  - LLM-08: origen de los datos del RAG o del ajuste fino (LLM04:2025).
  - LLM-09: desinformación (LLM09:2025).
  - LLM-10: datos sensibles en prompts y trazas (LLM02:2025).
- El reporte Markdown agrega una tabla por categoría LLM, y el SARIF agrega las etiquetas `OWASP-LLM-LLMxx:2025`.
- La detección de `llm-integration` reconoce Bedrock, MCP, LangGraph, LlamaIndex, litellm, vllm y huggingface-hub.

### Corregido

- La guía `facets/llm-integration.md` describía LLM-04 distinto de como está en el catálogo.

### Impacto por proyecto

| Proyecto | Qué verá |
|---|---|
| **Babel (Melquíades)** | 5 chequeos nuevos en la cola: LLM-06, 08, 09 y 10 quedan `pendiente` hasta revisarlos, y LLM-07 se evalúa solo. En la comparación con la corrida anterior aparecen como chequeos nuevos, no como fallas nuevas, salvo que LLM-07 encuentre algo. El reporte agrega la tabla LLM. Las excepciones aceptadas siguen vigentes porque los IDs no cambian. |
| **SGCD** | También recibe los 5 chequeos nuevos, porque ya tiene la faceta `llm-integration`. LLM-03 (acciones) y LLM-04 (datos personales a APIs externas) son los más relevantes para sus flujos de n8n. Ya tiene perfil confirmado. |
| **Ágora, letiende.co, Comandante, ConectaTech** | Sin cambios visibles porque no tienen la faceta `llm-integration`. Se puede actualizar ahora o esperar a la 2.0.0. |

**Recomendación (ya aplicada):** actualizar Babel y SGCD a la 1.1.0 antes de la 2.0.0 permitió resolver la cola LLM con la numeración de 2025.

---

## [1.0.0]: 2026-10-07

Versión inicial (PR #4 y #5): motor de verificación estática, catálogo de 116 chequeos contra ASVS 5.0.0 y Top 10:2025, 14 guías por faceta, modo live de solo lectura, reporte Markdown y SARIF, y calibración contra el corpus.

---

## Cómo reemplazar la skill en un proyecto

La skill no guarda datos del proyecto en su propio directorio: todo va a `<proyecto>/.owasp/`. Reemplazar `.claude/skills/owasp-security-verification` no borra perfiles, resultados ni excepciones.

```bash
SKILL_SRC=~/Documents/AgentesIA/ia-orchestration-skills/skills/owasp-security-verification
P=<ruta-del-proyecto>
git -C "$P" checkout -b chore/actualiza-owasp-skill   # omite este paso si el proyecto no usa git
rsync -a --delete --delete-excluded --exclude='.*' "$SKILL_SRC/" "$P/.claude/skills/owasp-security-verification/"
node "$P/.claude/skills/owasp-security-verification/scripts/validate-catalog.mjs"
node "$P/.claude/skills/owasp-security-verification/scripts/test.mjs"
cat "$P/.claude/skills/owasp-security-verification/VERSION"   # 2.0.0
find "$P/.claude/skills/owasp-security-verification" -name '.*' -not -name . | head   # debe salir vacío
```

`--exclude='.*'` deja fuera `.DS_Store`, `.omc/` y cualquier otro archivo o carpeta oculta: la skill no necesita ninguno. Si la copia anterior traía esos restos, `--delete-excluded` los elimina (sin esa opción, `--delete` no toca lo excluido).

Después:

1. **Con perfil** (Babel, SGCD, Ágora): corre `verify` y resuelve los ítems nuevos de la cola. Desde la 2.0.0, corre también `profile.mjs propose` para ver si se detectan facetas nuevas (`ai-agents`) y confírmalas con `profile.mjs confirm`.
2. **Sin perfil** (letiende.co, Comandante, ConectaTech): empieza con `profile`, como indica `SKILL.md`.
3. Haz commit solo de `.claude/skills/owasp-security-verification/` y, si cambió, de `.owasp/profile.json`. `results.json`, `history/` y `report.*` siguen fuera del repositorio.
