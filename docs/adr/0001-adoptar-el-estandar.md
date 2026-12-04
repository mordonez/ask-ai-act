# 0001. Adoptar el Estándar

- Estado: aceptada
- Fecha: 2026-12-05

## Contexto

Cada Proyecto de Miguel tenía sus propios comandos, hooks, CI y documentos, y cambiar de uno a otro costaba pensar.

## Decisión

ask-ai-act sigue el Estándar (`mordonez/obrador-estandar`, versión v0.6.2, `stack: node-ts`, `despliegue: al_subir`): las siete Recetas de `just`, versiones en `mise.toml`,
hooks con lefthook, CI con el workflow reutilizable, Dependabot, gitleaks y osv-scanner, `.env.example` solo con
nombres, `/health` con el commit desplegado y `AGENTS.md` con las secciones fijas. Se aplica con Copier y se
actualiza con `copier update`.

## Adaptaciones al Proyecto

- Las Recetas delegan en los scripts de npm, que se conservan (`dev`, `build`, `preview`, `test`, `test:watch`, `manifest`, `deploy`).
- El despliegue sigue siendo el de Cloudflare Pages por Git; `just deploy --confirmado` ejecuta la vía de emergencia (`npm run deploy`).
- `/health.json` lo escribe el build de Vite. No hay secretos: `.env.example` solo lleva un comentario.
- Biome pasa a ser el lint y formato (antes no había lint); su primer formateo va en un commit aparte.

## Consecuencias

- Lo que este Proyecto no cumpla a propósito va como Excepción al Estándar, con su motivo, en `AGENTS.md`.
- Un cambio del Estándar llega como Actualización al Estándar (`copier update`), que integra Miguel.
