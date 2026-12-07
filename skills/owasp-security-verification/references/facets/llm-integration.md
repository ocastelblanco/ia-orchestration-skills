# Faceta `llm-integration`

> CC BY-SA 4.0. Fuentes: LLM Prompt Injection Prevention, AI Agent Security, RAG Security.

ASVS 5.0 no tiene un capítulo de LLM. Esta faceta cubre las 10 categorías del **OWASP Top 10 for LLM Applications 2025** (`references/llm-top10-2025.json`); cada chequeo declara su categoría en `llm_top10`. LLM-01, LLM-03, LLM-08 y LLM-09 se marcan `asvs_gap` y se verifican contra la cheat sheet; los demás se apoyan en requisitos ASVS.

| Chequeo | LLM Top 10 | Qué revisar |
|---|---|---|
| LLM-01 separación | LLM01 Prompt Injection | Prompt de sistema fijo; el contenido externo (documentos OCR, mensajes de Telegram, webs) entra delimitado como datos y nunca se interpola en las instrucciones. |
| LLM-02 salida no confiable | LLM05 Improper Output Handling | La respuesta se valida contra un esquema JSON y se codifica antes de HTML, SQL o publicación. Nada de `eval` ni comandos con la salida. |
| LLM-03 acciones | LLM06 Excessive Agency | Publicar en redes, enviar correo o borrar requiere aprobación humana y credenciales acotadas. En n8n: un nodo de aprobación (Telegram o Wait) antes de la acción. |
| LLM-04 RAG | LLM08 Vector and Embedding Weaknesses, LLM02 | Las consultas al vector store filtran por usuario o tenant. Los datos personales enviados a una API externa (Gemini u OpenAI) requieren autorización bajo la Ley 1581. Con modelo local (Ollama), confirma que el puerto 11434 no está expuesto (CTR-01). |
| LLM-05 límites | LLM10 Unbounded Consumption | `max_tokens` o `num_predict`, timeout y límite por ejecución o usuario. |
| LLM-06 prompt de sistema | LLM07 System Prompt Leakage | Sin llaves ni URLs internas en el prompt; los permisos se aplican en código, no con «no reveles esto». |
| LLM-07 cadena de suministro (auto) | LLM03 Supply Chain | Sin `trust_remote_code=True`; `torch.load(..., weights_only=True)`; modelos con `revision` o digest fijados, no `latest`. |
| LLM-08 envenenamiento | LLM04 Data and Model Poisoning | Fuentes autorizadas para RAG o ajuste fino, validación previa y forma de retirar un documento. |
| LLM-09 desinformación | LLM09 Misinformation | Decisiones con efecto real: citas de fuentes, validación contra datos o revisión humana; la interfaz indica que el contenido es generado. |
| LLM-10 datos sensibles | LLM02 Sensitive Information Disclosure | Prompts y trazas sin datos personales ni secretos innecesarios; el contexto pertenece a quien consulta. |

Los IDs `LLM-01`…`LLM-10` son de esta skill; las categorías del estándar se escriben `LLM01`…`LLM10` y el reporte las muestra juntas.
