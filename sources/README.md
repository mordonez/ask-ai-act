# Fuentes

Material de origen para fundamentar el árbol de reglas de la Fase 1 y, más adelante, el corpus del RAG de la Fase 3. Nada de esto se genera con IA sin verificar contra el original — son extractos de documentos oficiales.

## `reglamento_consolidado_es.txt`

Reglamento (UE) 2024/1689 en español, consolidado a 27 de julio de 2026: incluye los cambios del Reglamento (UE) 2026/1744. Es la fuente para comprobar cualquier cita antes de codificarla en `src/rules/`. El texto consolidado tiene valor documental; el auténtico es el del Diario Oficial.

**Cómo actualizarlo:** EUR-Lex no admite descargas automáticas, pero la Oficina de Publicaciones sí. Cambia la fecha del final por la de la última consolidación:

```bash
curl -L -H 'Accept: application/xhtml+xml' -H 'Accept-Language: spa' https://publications.europa.eu/resource/celex/02024R1689-20260727
```

El fichero es ese HTML pasado a texto plano. Al cambiarlo, actualiza también la fecha del enlace en `src/rules/resources.ts` y `REVISION` en `src/rules/fechas.ts`.

## `aesia/guias-txt/`

Texto extraído (PDF → texto plano) de las 16 guías publicadas por AESIA en [aesia.digital.gob.es/es/guias](https://aesia.digital.gob.es/es/guias). Un fichero por guía, numerados igual que el original (`01-introduccion.txt` … `16-checklist.txt`).

**Uso:** verificar cualquier cita legal (artículo, anexo, apartado) contra el texto real antes de codificarla en `src/rules/`, en vez de fiarse de la memoria. Es el mismo tipo de verificación que ya se hizo para los 5 casos de `src/rules/cases.ts` — ahí se citó el Anexo/apartado exacto de `guias-txt/02-practica-ejemplos.txt` en vez de inventarlo.

## `aesia/notas/`

Notas condensadas, una por guía (`01-introduccion.md` … `16-checklist.md`), con el resumen de "qué dice de verdad" cada documento. Punto de partida más rápido que el texto completo para entender de qué trata una guía antes de decidir si hace falta profundizar en `guias-txt/`.

## `aepd/aepd-agentic.txt`

Extracto sobre IA agéntica de la AEPD (Agencia Española de Protección de Datos) — perspectiva de datos personales complementaria al Reglamento, mencionada en el post del blog que originó este proyecto.

## Procedencia y estado

Migrado desde el trabajo de investigación de un post de [miguelordonez.com](https://miguelordonez.com) sobre las guías de AESIA. Los PDFs originales completos (no solo el texto extraído) viven en el repo de ese blog, en `tmp/pdfs/aesia/` — no se han traído aquí para no duplicar binarios; si hace falta el PDF original de alguna guía, está ahí o en la web de AESIA.

Son documentos públicos de una administración española; se reproducen aquí como material de trabajo interno del proyecto, con atribución a AESIA/AEPD como fuente. Si en algún momento se publica contenido derivado de este material fuera del propio repo (por ejemplo, citas en la UI), debe mantenerse la atribución a la guía y el apartado concretos, igual que ya hace `src/rules/cases.ts`.
