# Faceta `ai-agents`

> CC BY-SA 4.0. Fuentes: OWASP Top 10 for Agentic Applications 2026, AISVS 1.01 (C9 y C10) y las cheat sheets AI Agent Security y MCP Security.

Se activa cuando hay herramientas que el modelo decide invocar: SDK de MCP o `.mcp.json`, LangGraph, CrewAI, nodos agente de n8n o *function calling* (`tool_choice`, `functionDeclarations`). Un chatbot sin herramientas solo necesita `llm-integration`. Los IDs de ASI van con año (`ASI04:2026`).

| Chequeo | ASI 2026 | AISVS 1.01 | Qué revisar |
|---|---|---|---|
| AGT-01 | ASI01 Agent Goal Hijack | C9.2.1, C9.3.5, C9.3.6 | Objetivo fijado en código. El contenido que el agente lee no se mezcla con las herramientas que actúan. |
| AGT-02 | ASI02 Tool Misuse and Exploitation | C9.3.1, C9.3.2, C9.3.7 | Cada herramienta: permisos mínimos, argumentos validados, destinos permitidos. |
| AGT-03 | ASI03 Identity and Privilege Abuse | C9.4.1, C9.5.1, C9.5.2, C9.5.7 | Credenciales propias y de corta duración; el permiso delegado nunca excede el original. |
| AGT-04 (auto) | ASI04 Agentic Supply Chain Vulnerabilities | C10.1.1, C10.1.2 | `npx -y paquete@x.y.z`, `uvx paquete==x.y.z`. Falla sin versión o con `@latest`. |
| AGT-05 (auto) | ASI05 Unexpected Code Execution (RCE) | C9.3.1, C10.1.3 | Nodo `executeCommand` en un flujo con agente (falla). `exec`, `eval` o `subprocess` en archivos que definen herramientas (revisión). |
| AGT-06 | ASI06 Memory & Context Poisoning | C8.2.3, C9.3.9 | Escrituras validadas, memoria separada por usuario y con caducidad. |
| AGT-07 | ASI07 Insecure Inter-Agent Communication | C9.4.1, C9.4.2, C9.5.5 | Solo con varios agentes: mensajes autenticados, sin repetición, delegación con política. Si no, `not-applicable`. |
| AGT-08 | ASI08 Cascading Failures | C9.1.1, C9.1.2, C9.1.3 | Tope de pasos, recursión y gasto; reintentos acotados; corte de emergencia. |
| AGT-09 | ASI09 Human-Agent Trust Exploitation | C9.2.1, C9.2.2, C9.6.2 | La aprobación (p. ej. mensaje de Telegram) se arma con los parámetros reales, no con la explicación del modelo. |
| AGT-10 | ASI10 Rogue Agents | C9.6.1, C12.4.2, C12.4.3 | Registro de auditoría que el agente no puede alterar e interruptor que revoca credenciales. |

## Cómo resolverlos

1. Empieza por los automáticos; `verify.mjs` ya los evaluó.
2. Para los de revisión, localiza dónde se definen las herramientas (`tools`, `functionDeclarations`, nodos `tool*`, `.mcp.json`) y abre solo esos archivos.
3. Un `pass` necesita la línea del control (la lista de destinos, el tope de pasos, el paso de aprobación). Sin esa línea, no hay `pass`.
4. La memoria persistente, MCP y la comunicación entre agentes son de este Top 10. Los datos del RAG se revisan en `llm-integration` (LLM-04 y LLM-08).
