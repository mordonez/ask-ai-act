import { NADA_PROHIBIDO, NINGUNA } from "../src/rules/cases";
import { type Evaluacion, recorrer } from "../src/rules/classify";
import type { Respuestas, Resultado } from "../src/rules/types";

/** Respuestas de una empresa que marca `usos` y no hace nada prohibido. */
export function empresa(usos: { habituales?: string[]; sensibles?: string[] }, resto: Respuestas = {}): Respuestas {
  return {
    usos: { marcadas: usos.habituales ?? [], duda: false },
    usos_sensibles: { marcadas: usos.sensibles ?? [], duda: false },
    ...NADA_PROHIBIDO,
    ...resto,
  };
}

/** Evalúa y falla diciendo qué pregunta falta. */
export function evaluar(respuestas: Respuestas): Evaluacion {
  const { evaluacion, actual } = recorrer(respuestas);
  if (!evaluacion) throw new Error(`Falta contestar: ${actual?.clave}`);
  return evaluacion;
}

export function resultado(respuestas: Respuestas, uso: string): Resultado {
  const encontrado = evaluar(respuestas).resultados.find((r) => r.uso === uso);
  if (!encontrado) throw new Error(`Sin resultado para ${uso}`);
  return encontrado;
}

export { NINGUNA };
