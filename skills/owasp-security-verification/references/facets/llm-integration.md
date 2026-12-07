# Faceta `llm-integration`

> CC BY-SA 4.0. Fuentes: LLM Prompt Injection Prevention, AI Agent Security, RAG Security.

ASVS 5.0 no tiene un capítulo de LLM. Esta faceta cubre las 10 categorías del **OWASP Top 10 for LLM Applications** en sus dos ediciones (2026, la de por defecto, y 2025) y se verifica contra **OWASP AISVS 1.01**. Cada chequeo declara `llm_top10` (con año: `LLM08:2026`) y `aisvs` (`v1.01-C9.2.1`). LLM-01, LLM-03, LLM-08 y LLM-09 siguen marcados `asvs_gap`. La edición del reporte se elige con `profile.mjs confirm --llm-top10 2025|2026`.

**La numeración cambió en 2026:** `LLM03` es Supply Chain en 2025 y Excessive Agency en 2026. Cita siempre el año.

| Chequeo | LLM Top 10 2026 (2025) | AISVS 1.01 | Qué revisar |
|---|---|---|---|
| LLM-01 separación | LLM01 Prompt Injection (LLM01) | C2.1.3, C2.1.6, C9.3.6 | Prompt de sistema fijo; el contenido externo (documentos OCR, mensajes de Telegram, webs, imágenes o audio con instrucciones ocultas) entra delimitado como datos y nunca se interpola en las instrucciones. |
| LLM-02 salida no confiable | LLM10 Improper Output Handling (LLM05) | C7.1.1, C9.3.2 | La respuesta se valida contra un esquema JSON y se codifica antes de HTML, SQL o publicación. Nada de `eval` ni comandos con la salida. Incluye código generado que se ejecuta sin revisión y destinos como terminales (ANSI) o URLs que se cargan solas. |
| LLM-03 acciones | LLM03 Excessive Agency (LLM06) | C9.2.1, C9.2.3, C9.3.1 | Publicar en redes, enviar correo o borrar requiere aprobación humana y credenciales acotadas. En n8n: un nodo de aprobación (Telegram o Wait) antes de la acción. |
| LLM-04 RAG | LLM09 Vector and Embedding Weaknesses, LLM02 (LLM08, LLM02) | C5.2.2, C5.2.3, C8.1.1 | Las consultas al vector store filtran por usuario o tenant. Los datos personales enviados a una API externa (Gemini u OpenAI) requieren autorización bajo la Ley 1581. Con modelo local (Ollama), confirma que el puerto 11434 no está expuesto (CTR-01). |
| LLM-05 límites | LLM06 Unbounded Consumption (LLM10) | C9.1.1, C9.1.2, C11.2.2 | `max_tokens` o `num_predict`, timeout, tope de pasos o recursión y límite por ejecución o usuario. Limitar solo peticiones por minuto no basta: también tokens y costo. |
| LLM-06 contexto oculto | LLM08 Hidden Context Exposure (LLM07 System Prompt Leakage) | C7.3.2, C9.5.4 | Sin llaves ni URLs internas en el prompt de sistema, las instrucciones, las políticas recuperadas ni los esquemas de herramientas. Asume que ese contexto se puede extraer: los permisos se aplican en código. |
| LLM-07 cadena de suministro (auto) | LLM04 Supply Chain (LLM03) | C4.1.2, C6.1.1, C6.1.2, C6.1.3 | Sin `trust_remote_code=True`; `torch.load(..., weights_only=True)`; modelos con `revision` o digest fijados, no `latest`. |
| LLM-08 envenenamiento | LLM05 Data and Model Poisoning (LLM04) | C1.1.2, C1.3.1, C8.2.3 | Fuentes autorizadas para RAG o ajuste fino (también con datos de usuarios), validación previa y forma de retirar un documento. |
| LLM-09 desinformación | LLM07 Misinformation (LLM09) | C7.2.1, C7.4.1, C12.3.2 | Decisiones con efecto real: citas de fuentes, validación contra datos o revisión humana; la interfaz indica que el contenido es generado. |
| LLM-10 datos sensibles | LLM02 Sensitive Information Disclosure (LLM02) | C5.2.3, C8.2.1, C9.5.3 | Prompts y trazas sin datos personales ni secretos innecesarios; el contexto pertenece a quien consulta. |

Los IDs `LLM-01`…`LLM-10` son de esta skill; las categorías del estándar se escriben `LLM01:2026` o `LLM01:2025`. Lo agéntico (herramientas que el modelo invoca, memoria persistente, MCP, comunicación entre agentes) pertenece al Agentic Top 10 y se cubre con la faceta [`ai-agents`](ai-agents.md).
