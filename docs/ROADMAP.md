# Roadmap

Este documento es el plan de trabajo. Está pensado para revisarse y corregirse antes de escribir código — cada fase tiene su alcance, sus entregables, sus preguntas abiertas y el criterio para pasar a la siguiente. Nada de esto es definitivo todavía.

## Principios de diseño

Válidos para las tres fases, no negociables sin discutirlo explícitamente:

1. **La clasificación legal la decide un árbol de reglas trazable y versionado, no un modelo de IA.** Cada conclusión debe poder mostrar: qué respuesta la provocó, qué artículo o anexo la sustenta, qué información falta si la conclusión es parcial, y cuándo se actualizó esa regla.
2. **Si faltan datos o hay ambigüedad, la respuesta correcta es "no se puede determinar todavía, faltan estas respuestas"** — nunca una clasificación inventada o "probable".
3. **El modelo de IA se usa para la parte conversacional**, no para la parte legal: hacer preguntas de seguimiento, convertir una descripción informal en información estructurada, explicar un artículo con palabras sencillas, responder citando la fuente exacta (Reglamento o guía de AESIA).
4. **Todo lo publicado debe ser auditable.** El árbol de reglas vive en el repo, versionado, con tests que comprueban que los casos de ejemplo de las guías de AESIA (promoción de empleados, bomba de insulina, ayudas sociales, biometría, denuncias falsas) clasifican como en las guías.
5. **Español primero.** Conectado a las guías de AESIA, no una traducción genérica del comprobador oficial de la UE.

## Fase 1 — Clasificador sin estado

**Objetivo:** dar una clasificación trazable y un plan de acción en pantalla, sin cuentas ni persistencia. Es la pieza que valida si el árbol de reglas y las preguntas están bien planteados antes de construir nada más grande encima.

**Alcance:**

- Árbol de reglas determinista que cubre: prácticas prohibidas (art. 5), pertenencia a Anexo I o Anexo III, filtro del artículo 6.3, y rol en la cadena (proveedor / responsable del despliegue / importador / distribuidor / representante autorizado).
- Wizard de preguntas en lenguaje sencillo (sí / no / no lo sé), una por pantalla.
- Resultado final: clasificación (fuera de ámbito / uso prohibido / alto riesgo / obligaciones de transparencia / GPAI / caso que requiere revisión especializada), el artículo o anexo que la sustenta, y un plan de acción (obligaciones aplicables, fechas relevantes, guías de AESIA a consultar, próxima acción concreta).
- Resultado exportable o copiable (aunque sea texto plano) — sin necesidad de cuenta para guardarlo.

**Explícitamente fuera de alcance en esta fase:** cuentas, inventario de varios sistemas persistente entre sesiones, cualquier llamada a un modelo de IA.

**Entregables:**

- ✅ Árbol de reglas documentado y versionado en TypeScript (`src/rules/`) — cubre art. 5 (9 prácticas prohibidas separadas), Anexo I/III, filtro art. 6.3 completo (las 4 tareas limitadas + perfilado + influencia material), y las dos obligaciones de transparencia del art. 50 (interacción y contenido generado) por separado — antes eran una sola pregunta con "o" en medio, y un sistema que solo genera contenido (sin conversar con nadie) recibía también la obligación de "informar de la interacción con una IA", que no le aplica. Caso real que lo destapó: una universidad que usa un LLM para redactar artículos institucionales.
- ✅ Tests automáticos (Vitest, `npm test`) que verifican que los 5 casos de uso reales de la guía 2 de AESIA clasifican como "alto riesgo" con el Anexo/apartado exacto citado en el PDF. 73 tests en verde.
- ✅ Enlaces por pregunta (`links`) al artículo/anexo exacto en artificialintelligenceact.eu, verificados que responden 200 antes de publicarlos — y una sección "Para profundizar" (`src/rules/resources.ts`) con 6 recursos generales (AI Act Explorer, comprobador de cumplimiento, resumen de alto nivel, gobernanza y aplicación de la Comisión, plan de acción de ciberseguridad e IA, informe del CGPJ sobre la ley española). Todas las preguntas menos una (la 9ª prohibición, del Reglamento 2026/1744, sin página dedicada en ese sitio) tienen al menos un enlace.
- ✅ Ejemplos de "sí" y "no" en listas separadas (sin verde ni rojo: en el art. 5 un "sí" es la mala noticia) en vez de un párrafo, con 2 ejemplos por lado en casi todas las preguntas (antes 1+1) — para que la diferencia se vea de un vistazo, no leyendo un párrafo entero.
- ✅ Excepción del art. 50.4 (revisión editorial sustantiva): si el contenido generado pasa por revisión humana real con responsabilidad editorial, no hace falta marcarlo. Encontrada en un experimento de validación (ver más abajo), no en uso normal — el árbol daba una obligación que no tocaba en el caso real que la destapó (una universidad redactando artículos institucionales con IA).
- ✅ Puerta de entrada del art. 2 (exclusiones de ámbito), antes de cualquier otra pregunta: fin militar/defensa/seguridad nacional (2.3), investigación y desarrollo antes de mercado (2.6/2.8), uso personal no profesional (2.10) — las tres excluyen del Reglamento entero sin más preguntas. Código abierto (2.12) se pregunta pero no corta el árbol: solo añade una nota al resultado final, y nunca si el sistema acaba siendo alto riesgo o uso prohibido. Sin esta puerta, un sistema militar o un modelo open-source podía salir "alto riesgo" cuando el Reglamento ni le aplica — hueco real detectado en una auditoría del árbol completo, no en un caso de prueba concreto.
- ✅ Vía de modelos de IA de uso general (GPAI, Capítulo V): pregunta si la organización es proveedora de un modelo de uso general y, si lo es, si tiene riesgo sistémico — resultado y plan de acción propios (`modelo_uso_general`), completamente al margen de la clasificación por Anexo I/III. Antes solo aparecía como una frase de refilón en el resultado "sin obligaciones específicas", nunca se determinaba de verdad.
- ✅ Rol en la cadena (proveedor / responsable del despliegue / importador / distribuidor / representante autorizado): conectado al flujo — se pregunta después de la clasificación (cuando el resultado es alto riesgo), no antes.
- ✅ Plan de acción (`src/rules/actionPlan.ts`): obligaciones por rol, guía de AESIA a consultar por obligación, próxima acción concreta y nota de plazo (Anexo III vs Anexo I). Contenido tomado del post del blog y de `sources/aesia/notas/`, no generado.
- ✅ UI del wizard desplegada en [aiact.miguelordonez.com](https://aiact.miguelordonez.com), probada de principio a fin en navegador (los 3 caminos: alto riesgo con rol y plan, uso prohibido sin pregunta de rol, y el árbol completo de las 9 prácticas prohibidas una a una).
- ✅ Las 9 prácticas prohibidas del art. 5 son preguntas separadas, no una sola pregunta con las 9 seguidas — con ejemplo de caso "sí" y caso "no" en cada una, para reducir el riesgo de que alguien conteste mal por no leer con atención un bloque largo.
- ✅ Resultado exportable: botón "Descargar CSV" (`src/rules/exportCsv.ts`) — mismas columnas que el checklist manual que ya se usaba antes (Tipo/Descripción/Guía/Estado/Responsable/Evidencia), ya filtrado por rol y con Estado="Pendiente" listo para importar a Google Sheets/Excel. No sustituye el seguimiento (eso sigue siendo Fase 2, si llega) — solo evita rellenarlo a mano desde cero. Probado en navegador interceptando el blob real, no solo con el test unitario.
- ✅ Bloque de contexto "Los seis resultados posibles" (`introHtml()` en `wizard.ts`), en la pantalla de inicio: los 6 resultados posibles explicados en una frase cada uno (mismos `ClassificationLabel` que usa el árbol, no categorías nuevas), qué NO hace la herramienta, y las fechas del art. 113 (las de alto riesgo, compartidas con el plan en `src/rules/fechas.ts`) con enlace al texto oficial en EUR-Lex en vez de una tabla de hitos que se desactualiza. Pensado para que alguien sin contexto previo del Reglamento entienda qué está a punto de responder sin salir de la app — motivado al comparar con dossiers externos tipo aisummitbarcelona.com/resources/eu-ai-act-explained, que sí mantienen tablas de fechas (riesgo de quedar desactualizadas).
- ✅ Auditoría de cobertura del árbol de preguntas contra el texto oficial completo (`eval/context/arbol-preguntas.md` + `sources/reglamento_ue_2024_1689_es.txt`, ver `eval/README.md`), y las correcciones que salieron de ella:
  - Las obligaciones de transparencia del art. 50 estaban incompletas y parcialmente conflacionadas. Ahora son cuatro preguntas/ramas independientes: 50.1 (interacción, sin cambios), 50.2 (marcado técnico del contenido generado, ya no exige que se publique — antes sí, y eso dejaba sin detectar la obligación de un proveedor con contenido generado pero no publicado), 50.4 (divulgación al publicar, con dos regímenes de excepción distintos según si el contenido es texto —revisión editorial— o imagen/audio/vídeo —sin excepción de revisión editorial en el texto legal, así que no se ofrece—), y 50.3, pregunta nueva (categorización biométrica o reconocimiento de emociones expuestos a personas físicas), un hueco real que no tenía ninguna pregunta antes.
  - El caso real de la universidad (revisión editorial sustantiva) ya no exime de todo el art. 50: exime de la divulgación pública (50.4), pero el marcado técnico (50.2) sigue aplicando — esa excepción es del 50.4, no existe para el 50.2 en el texto legal.
  - Ejemplo corregido en `prohibido_biometria_remota_tiempo_real`: la identificación biométrica diferida no es una "excepción tasada" del art. 5.1.h, cae fuera de ese artículo por no ser en tiempo real (régimen distinto, Anexo III).
  - 11 preguntas nuevas de tests en `tests/classify.test.ts` y `tests/actionPlan.test.ts` cubriendo las ramas nuevas y sus "no lo sé" — 84 tests en verde (antes 73).

**Experimento de validación, en dos rondas (3 sept 2026), ver `eval/`:**

- _Ronda 1_ (3 casos, sin contexto explícito, una sola ejecución cada uno): los 3 acertaron, y encontró la excepción del art. 50.4 que faltaba en el árbol (ya corregida arriba).
- _Ronda 2_ (arnés formal en `eval/`: 4 casos × 2 repeticiones, con un "buen contexto" de artículos verificados embebido en el prompt): **8/8 aciertos de clasificación**, pero la consistencia entre repeticiones no fue total — 3 de 4 casos dieron la misma cita legal las dos veces, 1 de 4 (biometría laboral) dio una cita más pobre en una de las dos ejecuciones idénticas. Detalle completo en `eval/results/2026-09-03-primera-corrida.md`.

**Conclusión de las dos rondas:** un modelo con buen contexto clasifica bien y casi siempre de forma consistente, con una muestra todavía pequeña (4 casos, 2 repeticiones). No es evidencia suficiente para sustituir el árbol de reglas por un prompt único — la inconsistencia encontrada en 1 de 4 casos es justo el tipo de fallo que el árbol, por construcción, no puede tener. Sí es evidencia sólida a favor de la Fase 3 tal como está planteada: un modelo con este mismo contexto ayudando a rellenar el árbol (convertir descripción libre en respuestas estructuradas), no decidiendo la clasificación por su cuenta. Para investigar más a fondo la línea del "prompt único" haría falta más casos, más repeticiones, y probar con GPT/Gemini además de Claude (`eval/` solo prueba Claude, es la limitación explícita de este entorno).

**Próximos pasos concretos de esta fase, en orden:**

- ✅ Persistencia local en `localStorage` (`src/ui/storage.ts`): el progreso se guarda en cada respuesta y sobrevive a un refresco; cada evaluación completada se guarda en un histórico local (máx. 20) visible como "Evaluaciones anteriores en este navegador". Solo en el navegador de quien lo usa — no es la Fase 2. Probado en navegador real: refresco a mitad de wizard retoma en la misma pregunta; al completar, el progreso se limpia y aparece en el histórico; "Empezar de nuevo" reinicia sin borrar el histórico acumulado.
- ✅ Nombre de empresa/sistema (opcional): primer paso antes de la primera pregunta, con "Prefiero no decirlo" para saltarlo. Identifica cada entrada del histórico ("Acme S.L. — Sistema de alto riesgo" en vez de solo la etiqueta) y aparece como subtítulo del resultado. Texto libre, así que se escapa explícitamente (`escapeHtml()`) antes de insertarlo en el HTML — probado en navegador con un intento de inyección de `<script>` en el nombre: se muestra como texto literal, no se ejecuta.
- ✅ Interfaz «expediente» (`src/ui/estilos.css`, `src/ui/recorrido.ts`): cada respuesta queda a la vista con su artículo, el resultado señala la respuesta que cita como base, y el fondo toma el color del resultado (rosa alto riesgo/prohibido, verde fuera de ámbito/sin obligaciones, amarillo transparencia, lila GPAI). Las tres respuestas tienen el mismo peso visual y el foco pasa al título de cada pantalla.

1. **Compartir el enlace fuera del propio autor y recibir el primer feedback real** — sigue siendo el criterio de éxito pendiente de esta fase, y ahora que hay estilo y persistencia no hay más excusa de "está a medio hacer" para no hacerlo.

**Preguntas abiertas:**

- ¿El wizard permite volver atrás y cambiar respuestas sin perder el progreso? (hoy no: cada respuesta es definitiva dentro de la sesión — la persistencia en `localStorage` del punto 1 no resuelve esto por sí sola, son cosas distintas)
- ¿Un único idioma (es) o también inglés desde el principio?
- ¿Cómo se comunica que esto no es asesoramiento legal, sin que el disclaimer arruine la confianza en la herramienta?
- ~~Stack y hosting~~ → decidido, ver `ARCHITECTURE.md` (Vite + TS + Vitest, Cloudflare Pages).

**Criterio de éxito para pasar a la fase 2:**

- Alguien ajeno al proyecto completa el wizard con un caso real (o uno de los 5 casos de ejemplo) y la clasificación coincide con la esperada.
- El árbol de reglas pasa sus tests.
- Al menos una persona fuera del autor lo usa y da feedback sobre si el resultado le sirvió para saber qué hacer a continuación.

## Fase 2 — Gestor con estado (inventario y seguimiento)

**Objetivo:** que una organización pueda guardar varios sistemas evaluados, asignarles responsables y evidencias, hacer seguimiento en el tiempo y recibir alertas cuando algo cambie. Esta es la parte que de verdad diferencia el proyecto del comprobador oficial.

**Alcance:**

- Cuentas / organizaciones (a decidir el modelo: individual vs. equipo desde el día uno).
- Guardar sistemas evaluados en la fase 1, con su histórico de clasificaciones si el sistema cambia.
- Por cada obligación aplicable: responsable asignado, evidencia adjunta o enlazada, estado (`Pendiente` / `En revisión` / `Completado` / `No aplica` con justificación obligatoria).
- Alertas cuando cambia el sistema (nueva versión, nueva finalidad) o cuando cambia la normativa/guía de referencia.
- Informes exportables pensados para tres audiencias distintas: dirección (resumen ejecutivo), ingeniería (checklist técnica), legal (trazabilidad y evidencias).

**Explícitamente fuera de alcance en esta fase:** la capa conversacional avanzada de la fase 3 (aunque el modelo de la fase 1 y 2 puede compartir infraestructura con ella más adelante).

**Entregables:**

- Modelo de datos: organización, sistema, evaluación, obligación, evidencia, responsable, historial de cambios.
- Autenticación.
- Backend con persistencia real (no solo el árbol de reglas en cliente de la fase 1).
- Dashboard de seguimiento.

**Preguntas abiertas — estas son grandes y merecen su propia conversación antes de tocar código:**

- Proveedor de autenticación.
- Base de datos y dónde vive (¿serverless tipo D1, Postgres gestionado, otra cosa?).
- Modelo: ¿gratis, freemium, open-source self-hosted, alguna combinación?
- Implicaciones legales de guardar datos de terceros sobre sus propios sistemas de IA: ¿quién es responsable del tratamiento de esos datos? ¿Hace falta un aviso legal y unos términos de servicio serios antes de aceptar el primer usuario real?
- Multi-tenant compartido vs. instancias separadas por organización.
- ¿Cómo se financia el mantenimiento de un servicio con estado, a diferencia de una página estática?

**Criterio de éxito para pasar a la fase 3:**

- Una organización piloto (real o simulada) usa el inventario durante varias semanas y lo encuentra útil para no perder el hilo de sus obligaciones.
- Las preguntas legales y de modelo de negocio de arriba tienen respuesta, no solo intención.

## Fase 3 — Capa conversacional (RAG sobre el Reglamento y las guías)

**Objetivo:** que un modelo ayude a explicar, rellenar y consultar — nunca a decidir la clasificación por su cuenta.

**Alcance:**

- Indexado (embeddings) del texto del Reglamento (UE) 2024/1689 y de las 16 guías de AESIA.
- Asistente que convierte una descripción libre del sistema ("tenemos un chatbot que filtra currículos") en respuestas estructuradas al árbol de la fase 1, en vez de que la persona rellene el wizard campo a campo.
- Explicación de artículos concretos en lenguaje sencillo, con la cita exacta de la fuente.
- Respuesta explícita "no lo sé, esto no está claro en el Reglamento ni en las guías" cuando corresponda, en vez de inventar.
- Revisión de documentación que la organización ya tenga (fichas de modelo, evaluaciones de riesgo) para sugerir qué falta.

**Explícitamente fuera de alcance:** que el asistente sea quien determina la clasificación final — eso sigue pasando siempre por el árbol de reglas de la fase 1.

**Entregables:**

- Pipeline de ingesta y _chunking_ del Reglamento y las guías.
- Índice vectorial y worker/servicio de consulta.
- _Guardrails_ que exigen cita de fuente en cada respuesta y evitan alucinaciones.
- Batería de evaluación: preguntas de prueba con respuesta esperada, para medir precisión de citas y tasa de "no lo sé" correcta antes de confiar en el asistente.

**Preguntas abiertas:**

- Proveedor de embeddings/LLM (Workers AI, como en el worker `ask-ai` de miguelordonez.com, u otro).
- Cómo mantener el índice actualizado cuando cambien el Reglamento o las guías de AESIA.
- Coste por consulta y cómo se controla si el proyecto crece.
- Umbral de confianza para decidir cuándo el asistente debe responder "no lo sé" en vez de arriesgarse.

**Criterio de éxito:**

- En la batería de evaluación, el asistente cita la fuente correcta y responde "no lo sé" cuando corresponde, sin inventar artículos ni anexos.

## Qué se decide después, no ahora

Explícitamente aparcado hasta que la fase 1 esté validada: nombre de dominio y marca definitivos, monetización, soporte multi-idioma más allá de español, integraciones con herramientas externas (Jira, Notion...), y cualquier compromiso de disponibilidad/soporte propio de un producto en producción con usuarios reales.
