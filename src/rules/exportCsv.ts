import type { Plan } from "./actionPlan";

/** El plan como tabla para Excel o Google Sheets, con columnas para repartir y seguir el trabajo. */

const CABECERA = [
  "Tipo",
  "Qué hacer",
  "Cómo",
  "Uso de IA",
  "Base legal",
  "Desde",
  "Estado",
  "Responsable",
  "Evidencia",
];

function campo(valor: string): string {
  return /[",;\n]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor;
}

export function buildCsv(plan: Plan): string {
  const tareas = (tipo: string, lista: Plan["ahora"]) =>
    lista.map((t) => [tipo, t.titulo, t.como, t.usos.join("; "), t.ref, t.desde, "Pendiente", "", ""]);
  const filas = [
    CABECERA,
    ...tareas("Obligación", [...plan.ahora, ...plan.despues]),
    ...tareas("Consejo", plan.consejos),
    ...plan.pendientes.map((p) => [
      "Por aclarar",
      p.texto,
      p.consultar,
      p.usoNombre ?? "",
      p.ref,
      "",
      "Pendiente",
      "",
      "",
    ]),
  ];
  // El BOM hace que Excel lea bien las tildes; el punto y coma es su separador en español.
  return `\uFEFF${filas.map((f) => f.map(campo).join(";")).join("\r\n")}\r\n`;
}
