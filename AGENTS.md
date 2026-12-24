# ask-ai-act

## Qué es

`ask-ai-act` convierte el Reglamento europeo de IA (UE 2024/1689) en un plan de trabajo con responsables y evidencias,
en vez de otro PDF por leer: inventaría sistemas de IA, los clasifica con un árbol de reglas trazable y saca un plan de
acción con seguimiento. Contexto y motivación en [`README.md`](README.md). Sigue el Estándar de Miguel Ordóñez
(`mordonez/obrador-estandar`, versión en `.copier-answers.yml`). MIT, proyecto público.

**Estado:** Fase 1 desplegada, muy temprana (puerta de entrada del art. 2, art. 5, GPAI, Anexo I/III + filtro 6.3, las
cuatro obligaciones del art. 50, rol, plan de acción, CSV, persistencia local y enlaces al artículo exacto). Vivo en
[aiact.miguelordonez.com](https://aiact.miguelordonez.com). Falta: volver atrás en las preguntas y granularizar
Anexo III e identificación biométrica remota. No adelantes Fase 2 (cuentas, persistencia) ni Fase 3 (RAG, LLM) mientras la
Fase 1 no esté validada.

## Comandos

Todo pasa por `just` (`just --list`): `setup`, `dev`, `fix`, `check`, `e2e`, `verify`, `deploy`.

- Antes de dar un trabajo por terminado: `just check` (Biome, `tsc -b` y los tests de Vitest) en verde. Antes de subir: `just verify`.
- `just dev` → `npm run dev` (http://localhost:5173). `just fix` formatea con Biome.
- `just e2e`: no aplica (sin tests de punta a punta).
- Los scripts de npm siguen valiendo: `npm test`, `npm run test:watch`, `npm run build`, `npm run preview`, `npm run manifest`.

## Dónde está cada cosa

- [`docs/ROADMAP.md`](docs/ROADMAP.md): el plan y el alcance de cada fase (fuente de verdad). Antes de construir algo,
  mira si ya es entregable, está fuera de alcance o es pregunta abierta.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): decisiones técnicas por fase, 🟡 abierto o 🟢 decidido. No asumas un
  stack que siga abierto. Si se resuelve una pregunta abierta, actualiza el documento en el mismo cambio.
- `src/rules/`: el árbol de reglas (`types.ts`, `questions.ts` con la cita legal, `classify.ts` —la única función que
  decide, pura—, `cases.ts` con los 5 casos de AESIA). La lógica legal se toca aquí, no en la UI.
- `src/ui/wizard.ts`: UI que recorre `classify()` pregunta a pregunta. Sin frameworks ni lógica legal.
- `src/ui/recorrido.ts`: la lista de respuestas con su artículo. Toda pregunta nueva del árbol lleva aquí su tema corto (lo exige el test).
- `src/ui/estilos.css`: el aspecto. El fondo es la carpeta y toma el color del resultado; la serif, solo para citas legales.
- `tests/`: Vitest. `classify.test.ts` cubre los 5 casos de AESIA y la regla «no lo sé». Toda rama nueva del árbol lleva su test.
- `scripts/`: manifiesto de preguntas y `health.mjs` (el `dist/health.json` del build).
- `GLOSSARY.md`: términos del dominio; úsalos tal cual. `CODING_STANDARDS.md`: convenciones.
- `docs/adr/`: decisiones. `docs/specs/`: Especificaciones y Criterios (los escribe Obrador).

## Reglas que no se doblan

- Trabaja en una rama; `main` solo recibe merges. Commits con conventional commits (lo comprueba el hook `commit-msg`).
- Test primero: todo cambio de comportamiento llega con el test que falla sin él.
- Desplegar es cosa de Miguel: `just deploy` sin argumentos solo enseña el plan.
- Principios de diseño (no se negocian sin discutirlo):
  1. La clasificación legal la decide un árbol de reglas trazable y versionado, nunca un modelo de IA; cada conclusión
     muestra qué respuesta la provocó y qué artículo o anexo la sustenta.
  2. Ante datos insuficientes, la respuesta es «no se puede determinar todavía, faltan estas respuestas»: nunca una
     clasificación inventada o «probable». «No lo sé» nunca se trata como sí o no.
  3. Un modelo de IA solo se usa en la parte conversacional (Fase 3) y nunca decide la clasificación.
  4. Todo es auditable: el árbol vive como datos versionados, con tests contra los 5 casos de las guías de AESIA.
  5. Español primero: no es una traducción del comprobador oficial de la UE.
- Si una decisión nueva no está prevista en el roadmap, añádela al documento correspondiente en vez de improvisarla en código.

## Despliegue y salud

Forma: `al_subir`. Cada `git push` a `main` lo construye (`npm run build`) y publica Cloudflare Pages, conectado al repo.
Producción: https://aiact.miguelordonez.com. `GET /health.json` → `{"ok":true,"commit":"<sha>"}`: el build lo escribe en
`dist/health.json` con el commit de `CF_PAGES_COMMIT_SHA` (o, si falta, de `git rev-parse HEAD`).
Cloudflare no lee `mise.toml`: toma Node de `.node-version`, que lleva la misma versión; se cambian juntos.
Vía de emergencia, solo si el automático falla: `just deploy --confirmado` (= `npm run deploy`:
`npm run build && wrangler pages deploy dist --project-name=ask-ai-act`).

## Secretos

env: no aplica. El código no lee variables de entorno y `.env.example` no lleva nombres. La estructura de sops
(`secretos.sops.yaml`, `mise.secretos.toml`) está lista pero sin secretos: el primero lo añade Miguel (`just secretos`) y lo
pone en producción a mano ([guía](https://github.com/mordonez/obrador-estandar/blob/main/skills/adoptar-estandar/secretos-en-produccion.md)).
Ningún agente descifra nada.

## Fuera de los agentes

Cuando se adopte esto en una copia de Miguel: `just setup` (quita un `core.hooksPath` heredado e instala lefthook) y,
si quiere, un `.claude/settings.json` según la guía del Estándar. Nada se toca en el dashboard de Cloudflare Pages.

## Excepciones al Estándar

Ninguna.
