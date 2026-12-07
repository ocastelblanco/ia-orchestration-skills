# Plan de migración a los estándares OWASP 2026

Estado: **migración terminada: versión 2.0.0 (2026-12-07).** Las fases 0 a 5 están hechas.
Los cambios que verá cada proyecto están en [`CHANGELOG.md`](CHANGELOG.md).

## Decisiones tomadas

| # | Decisión | Motivo |
|---|---|---|
| D1 | Al publicar la fase 3, el LLM Top 10 **2026** queda como versión por defecto. 2025 sigue disponible desde el perfil (`standards.llm_top10: "2025"`). | La fase 0 confirmó que 2026 está publicado como versión final (ver abajo). La recomendación original era dejar 2025 por defecto *mientras* 2026 no fuera final. |
| D2 | Los riesgos de agentes van en una **faceta nueva `ai-agents`**, separada de `llm-integration`. | Un chatbot sin herramientas no debe recibir chequeos de agentes. |
| D3 | Las etiquetas SARIF cambian sin un periodo de compatibilidad: `OWASP-LLM-LLM08:2025` pasa a `OWASP-LLM08:2026`. | Ningún proyecto usa todavía code scanning con estas etiquetas. |
| D4 | Los IDs de los estándares de IA siempre se escriben **con año o versión** (`LLM08:2026`, `ASI04:2026`, `v1.01-C10.1.1`). | En 2026 se renumeró el LLM Top 10: `LLM03` es Supply Chain en 2025 y Excessive Agency en 2026. |
| D5 | Para los chequeos de IA se adopta **OWASP AISVS 1.01** como estándar verificable, igual que ASVS para el resto. | Reemplaza la mayoría de los `asvs_gap` por requisitos `Verify that…` con nivel L1–L3. |

## Resultado de la fase 0 (fuentes consultadas el 2026-12-07)

| Estándar | Estado verificado | Fuente |
|---|---|---|
| OWASP Top 10 (web) | 2025 sigue siendo la versión vigente; no hay edición 2026 anunciada. | https://top10.owasp.org/2025/ |
| ASVS | 5.0.0 sigue siendo la estable. El *release* `latest` (2026-12-02) es una versión preliminar que OWASP marca como no apta para producción. | https://github.com/OWASP/ASVS/releases |
| Cheat Sheet Series | 143 guías (había 137): llegaron 6 nuevas y no se eliminó ninguna. | https://github.com/OWASP/CheatSheetSeries |
| LLM Top 10 2026 | **Publicado el 4 de agosto de 2026.** La fuente canónica es `2026/final/`, con mapeos legibles por máquina en `final/mappings/`. | https://github.com/GenAI-Security-Project/GenAI-LLM-Top10/tree/main/2026 |
| Agentic Top 10 2026 | Publicado (anunciado el 2025-12-09). Categorías ASI01–ASI10. | https://genai.owasp.org/top-10-for-agentic-applications-2026/ |
| **AISVS** (nuevo) | 1.0 (2026-10-16, congelado) y **1.01** (estable más reciente). 12 capítulos, 213 requisitos, L1–L3. No tiene CSV: el índice se construye desde `1.01/en/*.md`. | https://github.com/OWASP/AISVS |

Hallazgos que cambian el plan original:

- El prefacio de 2026 lo dice de forma explícita: *"What used to be System Prompt Leakage is now Hidden Context Exposure, a broader framework"*. LLM08:2026 incluye prompts de sistema, instrucciones del desarrollador, políticas recuperadas por RAG y **esquemas de herramientas**. Deja fuera la memoria persistente, que pasa a ASI06.
- Varias categorías de 2026 crecieron:
  - LLM01 incluye ataques multimodales.
  - LLM04 incluye artefactos de modelo promovidos sin verificar y *slopsquatting*.
  - LLM05 incluye la subversión del ajuste fino.
  - LLM10 incluye el código inseguro que generan los asistentes.
- Las páginas de 2026 envían a ASI todo lo agéntico: servidores MCP y registros de herramientas (ASI04), memoria (ASI06) y canales entre agentes (ASI07).
- AISVS 1.01 trae el capítulo **C10 MCP Security** y el **C9 Orchestration and Agentic Action**, que son la base verificable de la fase 4.
- **SGCD** (`flujo-n8n`) ya detecta `llm-integration`, pero por las llamadas HTTP a `generativelanguage.googleapis.com` desde sus flujos y scripts (no tiene nodos LangChain ni nodos agente). Es el segundo proyecto con LLM. *Corrección de la fase 4: antes decía que se detectaba por nodos LangChain.*
- **La detección tiene un hueco.** Melquíades (Babel) llama a Gemini con `fetch` a `generativelanguage.googleapis.com` desde código TypeScript. `detect-stack` solo busca ese host en archivos `*.json`, así que la faceta `llm-integration` de Babel existe porque se activó a mano.

Correspondencia 2025 → 2026 de los chequeos actuales (confirmada con el prefacio de 2026):

| Chequeo | 2025 | 2026 |
|---|---|---|
| LLM-01 | LLM01 | LLM01 Prompt Injection |
| LLM-02 | LLM05 | LLM10 Improper Output Handling |
| LLM-03 | LLM06 | LLM03 Excessive Agency |
| LLM-04 | LLM08, LLM02 | LLM09 Vector and Embedding Weaknesses, LLM02 |
| LLM-05 | LLM10 | LLM06 Unbounded Consumption |
| LLM-06 | LLM07 System Prompt Leakage | LLM08 Hidden Context Exposure (alcance más amplio) |
| LLM-07 | LLM03 | LLM04 Supply Chain |
| LLM-08 | LLM04 | LLM05 Data and Model Poisoning |
| LLM-09 | LLM09 | LLM07 Misinformation |
| LLM-10 | LLM02 | LLM02 Sensitive Information Disclosure |

## Fases

```
Fase 0 ✓ ──┬─ Fase 1 (cheat sheets) ─┐
           ├─ Fase 2 (desfase ASVS) ─┼─> Fase 5 (cierre y versión 2.0.0)
           └─ Fase 3 (LLM 2026 + AISVS) ─> Fase 4 (ai-agents) ─┘
```

Cada fase es un PR. Con el motor JIT nunca hay más de 2 fases activas.

### Fase 1: índice de cheat sheets (hecha)

- Script `scripts/refresh-cheatsheets.mjs` que regenera `cheatsheets.json` desde el repositorio de OWASP y avisa si alguna guía citada desapareció.
- Reasignar las guías nuevas:
  - `CORS_Security` para el chequeo con la regla `cors-wildcard`.
  - `Path_Traversal_Prevention` para las subidas de archivos y los `include` dinámicos.
  - `HTTP_Request_Smuggling_Prevention` y `Server_Side_Document_and_Media_Rendering`: ningún chequeo trata ese tema con exactitud, así que se agregaron como lectura de apoyo de las facetas `containers` y `python-web` y no como cheat sheet principal de un chequeo.
- `React_Security` queda anotada para una futura faceta de React.
- Hecho cuando: `validate-catalog` y `test.mjs` pasan, y los enlaces de corrección apuntan a las guías nuevas.

### Fase 2: alerta de desfase de ASVS (hecha)

- Script `scripts/asvs-drift.mjs`: descarga el CSV del *release* `latest`, lo compara con `asvs-5.0.0.json` y lista los requisitos citados por el catálogo que cambiaron de texto, de nivel o de ID.
- No migra nada: solo advierte antes de que salga una 5.0.1 o una 5.1.
- Hecho cuando: el script corre contra la versión preliminar actual y su salida queda documentada en `sources.md`.
- Resultado al 2026-12-07 contra `latest`: 0 requisitos nuevos o ausentes, 0 cambios de nivel y 3 requisitos citados con cambios solo de redacción (`re-authentication` pasó a `reauthentication` en 7.2.4, 7.3.1 y 7.3.2). No hay nada que migrar.
- El script ignora los marcadores editoriales `[P:GRAMMAR]` que la versión preliminar antepone a algunos requisitos, y clasifica como editorial lo que solo cambia en guiones o mayúsculas.

### Fase 3: LLM Top 10 2026 y AISVS (cambia el esquema) (hecha)

- `references/llm-top10-2026.json`, generado desde `2026/final/`.
- `llm_top10` pasa a IDs con año: `["LLM09:2026", "LLM02:2026", "LLM08:2025", "LLM02:2025"]`. Se migran los 10 chequeos con la tabla de arriba.
- `references/aisvs-1.01.json`, construido con un script `build-aisvs-index.mjs` a partir del Markdown. Campo `aisvs` en los chequeos `LLM-*` y `AGT-*`. El validador comprueba que los IDs existen y que el nivel es coherente, igual que con ASVS.
- El validador exige que las 10 categorías de **cada** versión del LLM Top 10 tengan chequeo.
- Perfil:
  - `standards.llm_top10` admite `"2025"` o `"2026"`; si falta, se usa 2026.
  - El reporte y el SARIF muestran solo la versión elegida.
  - `profile.mjs` lee los perfiles anteriores sin errores.
- LLM-06: ampliar `verify` y `look` a Hidden Context Exposure (instrucciones del desarrollador, políticas recuperadas, esquemas de herramientas).
- Ajustar el alcance de LLM-01, LLM-07 (*slopsquatting*, artefactos de modelo sin verificar), LLM-08 y LLM-02 a lo que ahora cubre cada categoría de 2026.
- Detección: buscar los hosts de API de LLM también en el código (`*.ts`, `*.js`, `*.mjs`, `*.py`, `*.php`), no solo en JSON.
- Hecho cuando: hay pruebas de cobertura por versión y de selección de versión en el perfil, y Babel queda detectado como `llm-integration` sin activarlo a mano.
- Verificado el 2026-12-07: la detección sobre Babel y SGCD encuentra `llm-integration` en el código; `verify` + `report` sobre Babel (salida en una carpeta temporal, sin tocar su `.owasp/`) generan el reporte con la tabla LLM Top 10:2026 y AISVS 1.01.
- **Quedó para la fase 4:** las etiquetas `OWASP-ASI0x:2026` de SARIF y la lectura de los mapeos oficiales ASI↔LLM de `final/mappings/`.

### Fase 4: Agentic Top 10 2026 (faceta `ai-agents`) (hecha)

- Detección: SDK de MCP o `.mcp.json`, LangGraph, CrewAI, AutoGen, OpenAI Agents, Claude Agent SDK, nodos agente de n8n y definiciones de herramientas para *function calling*.
- Campo `agentic_top10` (`ASI01:2026`…) con exigencia de cobertura completa.
- Chequeos `AGT-*`, con el requisito AISVS de cada uno:

| ASI | Chequeo nuevo | Tipo |
|---|---|---|
| ASI01 Agent Goal Hijack | objetivos fijados y versionados; validar la intención antes de acciones de alto impacto | review |
| ASI02 Tool Misuse & Exploitation | perfil de mínimo privilegio por herramienta; validar argumentos; lista de salidas de red permitidas | review |
| ASI03 Identity & Privilege Abuse | identidad propia del agente y permisos acotados a la tarea, sin heredar credenciales | review |
| ASI04 Agentic Supply Chain | servidores MCP o herramientas sin versión fijada (`npx -y paquete` sin `@versión`, `uvx` sin versión) | **auto** |
| ASI05 Unexpected Code Execution | herramientas de shell, `exec` o `eval` al alcance del agente sin sandbox | **auto** |
| ASI06 Memory & Context Poisoning | escrituras en memoria validadas, separadas por usuario y con vencimiento | review |
| ASI07 Insecure Inter-Agent Communication | autenticación mutua, mensajes firmados y protección anti-replay | review |
| ASI08 Cascading Failures | cuotas, tope de pasos y recursión, cortocircuitos | review |
| ASI09 Human-Agent Trust Exploitation | la aprobación muestra la acción real, no la justificación del modelo | review |
| ASI10 Rogue Agents | registro de auditoría inmutable e interruptor de apagado | review |

- Guía `facets/ai-agents.md` de menos de 40 líneas, fixtures para las reglas automáticas y calibración contra el corpus, incluido Melquíades (Babel). Los flujos de n8n de SGCD sirven para comprobar que `ai-agents` no se activa sin nodos agente.
- Hecho cuando: el validador exige cobertura ASI completa, las pruebas pasan y la verificación de Babel genera la cola `AGT-*`.
- Verificado el 2026-12-07 con `verify` sobre copias de salida temporales: Babel activa `ai-agents` (por *function calling*) y genera `AGT-01` a `AGT-10` (2 automáticos sin hallazgos y 8 pendientes de revisión); SGCD, Ágora, letiende.co, Comandante, ConectaTech y aula-virtual no la activan.
- Decisiones de la implementación: AGT-04 y AGT-05 son las dos reglas automáticas; los títulos de las categorías siguen las páginas de genai.owasp.org (el repositorio usa `&` en `Tool Misuse & Exploitation`); los mapeos oficiales ASI↔LLM de `final/mappings/` no se incorporaron porque ningún reporte los necesita todavía.

### Fase 5: cierre (hecha)

- `sources.md`: versión y fecha de verificación de las 6 fuentes.
- `SKILL.md`: descripción y estándares.
- `CHANGELOG.md`: pasar la sección "Sin publicar" a `2.0.0`, con fecha.
- Reinstalar la skill en los proyectos siguiendo la guía del CHANGELOG.

## Cuándo revisar de nuevo

- La edición del OWASP Top 10 posterior a 2025, previsiblemente hacia 2028–2029.
- Una ASVS 5.0.1 o 5.1: la fase 2 avisa.
- AISVS 1.02: ya se trabaja en `1.02-dev/`.
- La revisión siguiente del Agentic Top 10.

## Pendientes tras la 2.0.0

- **Mapeos oficiales ASI↔LLM** de `GenAI-LLM-Top10/2026/final/mappings/`: no se incorporaron porque ningún reporte los necesita. Retomar si se quiere mostrar, en una falla agéntica, la categoría LLM relacionada. Los títulos de las categorías ASI siguen las páginas de genai.owasp.org; el repositorio usa `&` en dos (`Tool Misuse & Exploitation`, `Identity & Privilege Abuse`).
- **LLM-07** (cadena de suministro de modelos) no detecta *slopsquatting* ni artefactos de modelo sin verificar: requiere revisión humana.
- **Agentic Top 10 2026:** el PDF no se pudo leer como texto; los títulos y el alcance salen de las páginas de cada categoría. Contrastar con el PDF si OWASP publica una fe de erratas.
- **Revisar con `refresh-cheatsheets.mjs` y `asvs-drift.mjs`** antes de cada versión menor de la skill.
