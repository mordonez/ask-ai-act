# ask-ai-act

Averigua en unas pocas preguntas cómo afecta el Reglamento europeo de Inteligencia Artificial a tu empresa y qué tienes que hacer. Abierto, en español y sin registro.

**[Probar la demo](https://aiact.miguelordonez.com)**

## Qué hace

- Pregunta para qué usa la IA una empresa, en lenguaje llano. Quien solo usa ChatGPT contesta 5 pantallas.
- Clasifica cada uso con un árbol de reglas determinista y enseña el artículo que lo sustenta.
- Da un plan: qué hacer ya, qué llega con fecha y qué falta por aclarar. Se imprime o se descarga para Excel.
- Entrega los papeles ya escritos: la guía para el equipo, la sesión de formación con su registro, los avisos y el correo al proveedor.
- Si no sabes algo, sigues hasta el final y te dice quién puede saberlo, en vez de inventar una conclusión.

El árbol está probado contra los cinco casos de ejemplo de la guía 2 de AESIA y contrastado con el texto del Reglamento consolidado a 27 de julio de 2026.

En qué se diferencia de otras herramientas: [`docs/COMPARATIVA.md`](docs/COMPARATIVA.md).

## Estado

🚧 **Fase 1, piloto.** Ningún jurista ha validado todavía las reglas. No incluye cuentas, servidor ni llamadas a modelos de IA.

## Principios

- La clasificación legal la decide código versionado y testeado, nunca un modelo de IA.
- Cada resultado debe ser trazable hasta una respuesta y una referencia legal.
- La falta de información produce un resultado no determinado.
- Español primero.

> Esta herramienta no ofrece asesoramiento legal ni sustituye una revisión jurídica. Consulta también el [Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1689) y los recursos oficiales de la Comisión Europea.

## Desarrollo local

```bash
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`.

```bash
npm test       # ejecuta los tests
npm run build  # crea el build de producción
```

## Hoja de ruta

El proyecto avanza por fases:

1. Clasificador sin estado.
2. Inventario y seguimiento con persistencia.
3. Capa conversacional sobre el Reglamento y las guías.

Consulta el [roadmap](docs/ROADMAP.md) para conocer el alcance y la [arquitectura](docs/ARCHITECTURE.md) para revisar las decisiones técnicas.

## Licencia

[MIT](LICENSE)
