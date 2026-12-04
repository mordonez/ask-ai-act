# 0001. Adoptar el Estándar

- Estado: aceptada
- Fecha: la del commit que la añade

## Contexto

Cada Proyecto de Miguel tenía sus propios comandos, hooks, CI y documentos, y cambiar de uno a otro costaba pensar.

## Decisión

ask-ai-act sigue el Estándar (`mordonez/obrador-estandar`): las siete Recetas de `just`, versiones en `mise.toml`,
hooks con lefthook, CI con el workflow reutilizable, Dependabot, gitleaks y osv-scanner, `.env.example` solo con
nombres, `/health` con el commit desplegado y `AGENTS.md` con las secciones fijas. Se aplica con Copier y se
actualiza con `copier update`.

## Consecuencias

- Lo que este Proyecto no cumpla a propósito va como Excepción al Estándar, con su motivo, en `AGENTS.md`.
- Un cambio del Estándar llega como Actualización al Estándar (`copier update`), que integra Miguel.
