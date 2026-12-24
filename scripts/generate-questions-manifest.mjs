#!/usr/bin/env node
// Vuelca las preguntas de src/rules/questions.ts en eval/context/arbol-preguntas.md,
// para pasárselas a un agente que audite la cobertura del árbol contra
// sources/reglamento_consolidado_es.txt (ver eval/README.md).
//
// Uso: npm run manifest

import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const { PREGUNTAS } = await import("../src/rules/questions.ts");

const opcion = (o) => `- ${o.texto}${o.ejemplo ? ` — ${o.ejemplo}` : ""}${o.ref ? ` (${o.ref})` : ""}`;
const entrada = (p) =>
  [
    `## \`${p.id}\` — ${p.ref}`,
    `**${p.texto}** (${p.tipo === "una" ? "se elige una" : "casillas, con «Ninguna de estas»"})`,
    ...(p.ayuda ? [p.ayuda] : []),
    p.opciones.map(opcion).join("\n"),
    `Por qué: ${p.porque}`,
  ].join("\n\n");

const texto = `# Preguntas del árbol (generado, no editar a mano)

Sale de \`src/rules/questions.ts\` con \`npm run manifest\`. Todas admiten «No estoy seguro».
Cuándo se hace cada una lo decide \`src/rules/classify.ts\`.

Total: ${PREGUNTAS.length} preguntas posibles; cada empresa contesta solo las que le tocan.

${PREGUNTAS.map(entrada).join("\n\n")}
`;

const salida = fileURLToPath(new URL("../eval/context/arbol-preguntas.md", import.meta.url));
await writeFile(salida, texto, "utf-8");
console.log(`Generado ${salida} (${PREGUNTAS.length} preguntas).`);
