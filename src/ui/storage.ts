import { PREGUNTAS } from "../rules/questions";
import type { Respuesta, Respuestas } from "../rules/types";

/**
 * Las respuestas se guardan solo en este navegador, para poder cerrar
 * la página y seguir otro día. `localStorage` puede fallar (modo
 * privado, cuota): entonces todo funciona igual, pero sin memoria.
 */

const CLAVE = "ask-ai-act:respuestas:v2";
/** De la versión anterior: otro árbol, con errores ya corregidos. No se pueden aprovechar. */
const CLAVES_ANTIGUAS = ["ask-ai-act:progress:v1", "ask-ai-act:history:v1"];

const POR_ID = new Map(PREGUNTAS.map((p) => [p.id, p]));

/** Descarta lo que no encaje con las preguntas de hoy: así un cambio del árbol no deja respuestas huérfanas. */
export function sanear(datos: unknown): Respuestas {
  if (typeof datos !== "object" || datos === null) return {};
  const limpias: [string, Respuesta][] = [];
  for (const [clave, valor] of Object.entries(datos)) {
    const pregunta = POR_ID.get(clave.split("/").at(-1) ?? "");
    const { marcadas, duda } = (valor ?? {}) as Partial<Respuesta>;
    if (!pregunta || !Array.isArray(marcadas) || typeof duda !== "boolean") continue;
    if (!marcadas.every((m) => pregunta.opciones.some((o) => o.id === m))) continue;
    // En las de elegir una: o una opción, o la duda.
    if (pregunta.tipo === "una" && marcadas.length !== (duda ? 0 : 1)) continue;
    limpias.push([clave, { marcadas, duda }]);
  }
  return Object.fromEntries(limpias);
}

export function cargar(): Respuestas {
  try {
    for (const antigua of CLAVES_ANTIGUAS) localStorage.removeItem(antigua);
    return sanear(JSON.parse(localStorage.getItem(CLAVE) ?? "{}"));
  } catch {
    return {};
  }
}

export function guardar(respuestas: Respuestas): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(respuestas));
  } catch {
    // Sin memoria disponible: se sigue en esta página.
  }
}

export function borrar(): void {
  try {
    localStorage.removeItem(CLAVE);
  } catch {
    // Nada que borrar.
  }
}
