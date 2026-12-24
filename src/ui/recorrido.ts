import type { Answer, Answers, ClassificationResult } from "../rules/types";
import { ALL_QUESTIONS } from "./preguntas";

/**
 * El recorrido: qué se ha respondido, en qué artículo y qué respuesta
 * cita el resultado como base. Solo ordena para enseñar; no decide
 * nada. La «base» sale de los `legalRefs` que devuelve `classify()`,
 * así que si el resultado cita algo que no es una pregunta (p. ej. el
 * art. 4), no se señala ninguna respuesta.
 */

const TRAMOS = {
  ambito: "Ámbito",
  prohibidos: "Usos prohibidos",
  uso_general: "Modelos de uso general",
  alto_riesgo: "Alto riesgo",
  transparencia: "Transparencia",
} as const;

type TramoId = keyof typeof TRAMOS;

/** Nombre corto de cada pregunta, para reconocerla en la lista sin releerla entera. */
export const TEMAS: Record<string, { tramo: TramoId; tema: string }> = {
  exclusion_militar: { tramo: "ambito", tema: "Uso militar o de defensa" },
  exclusion_investigacion_desarrollo: { tramo: "ambito", tema: "Solo investigación" },
  exclusion_uso_personal: { tramo: "ambito", tema: "Uso personal" },
  es_codigo_abierto: { tramo: "ambito", tema: "Código abierto" },
  es_sistema_ia: { tramo: "ambito", tema: "Es un sistema de IA" },
  prohibido_manipulacion: { tramo: "prohibidos", tema: "Manipulación" },
  prohibido_vulnerabilidades: { tramo: "prohibidos", tema: "Explotar vulnerabilidades" },
  prohibido_scoring_social: { tramo: "prohibidos", tema: "Puntuación social" },
  prohibido_prediccion_delictiva: { tramo: "prohibidos", tema: "Predicción de delitos" },
  prohibido_reconocimiento_facial: { tramo: "prohibidos", tema: "Base de datos de caras" },
  prohibido_inferencia_emocional: { tramo: "prohibidos", tema: "Emociones en trabajo o aula" },
  prohibido_categorizacion_biometrica: { tramo: "prohibidos", tema: "Categorización biométrica" },
  prohibido_biometria_remota_tiempo_real: { tramo: "prohibidos", tema: "Biometría en tiempo real" },
  prohibido_contenido_intimo: { tramo: "prohibidos", tema: "Contenido íntimo" },
  es_modelo_uso_general: { tramo: "uso_general", tema: "Modelo de uso general" },
  gpai_riesgo_sistemico: { tramo: "uso_general", tema: "Riesgo sistémico" },
  anexo_i: { tramo: "alto_riesgo", tema: "Producto regulado" },
  anexo_iii: { tramo: "alto_riesgo", tema: "Ámbito sensible" },
  realiza_perfilado: { tramo: "alto_riesgo", tema: "Perfilado de personas" },
  influye_materialmente: { tramo: "alto_riesgo", tema: "Influye en la decisión" },
  tarea_procedimental_limitada: { tramo: "alto_riesgo", tema: "Tarea procedimental" },
  mejora_resultado_humano_terminado: { tramo: "alto_riesgo", tema: "Mejora un trabajo humano" },
  detecta_patrones_sin_sustituir: { tramo: "alto_riesgo", tema: "Detecta patrones" },
  tarea_preparatoria: { tramo: "alto_riesgo", tema: "Tarea preparatoria" },
  interactua_con_personas: { tramo: "transparencia", tema: "Habla con personas" },
  genera_contenido_sintetico: { tramo: "transparencia", tema: "Genera contenido" },
  es_ultrafalsificacion: { tramo: "transparencia", tema: "Imagen o audio que parece real" },
  texto_interes_publico: { tramo: "transparencia", tema: "Informa al público" },
  revision_editorial_sustantiva: { tramo: "transparencia", tema: "Revisión editorial" },
  transparencia_biometria_emociones: { tramo: "transparencia", tema: "Biometría o emociones" },
};

export interface Paso {
  id: string;
  tema: string;
  legalRef: string;
  /** undefined = es la pregunta que se está respondiendo ahora. */
  respuesta: Answer | undefined;
  /** El resultado cita el artículo de esta pregunta. */
  esBase: boolean;
}

export interface Tramo {
  nombre: string;
  estado: "hecho" | "actual" | "pendiente";
  pasos: Paso[];
}

export function buildRecorrido(input: { answers: Answers; actual?: string; result?: ClassificationResult }): Tramo[] {
  const { answers, actual, result } = input;
  const tramoActual = actual ? TEMAS[actual]?.tramo : undefined;

  const tramos = (Object.keys(TRAMOS) as TramoId[]).map((id): Tramo => {
    const pasos = ALL_QUESTIONS.filter(
      (q) => TEMAS[q.id]?.tramo === id && (answers[q.id] !== undefined || q.id === actual),
    ).map((q) => ({
      id: q.id,
      tema: TEMAS[q.id]?.tema ?? q.id,
      legalRef: q.legalRef,
      respuesta: answers[q.id],
      esBase: result?.legalRefs.includes(q.legalRef) ?? false,
    }));
    const estado = id === tramoActual ? "actual" : pasos.length > 0 ? "hecho" : "pendiente";
    return { nombre: TRAMOS[id], estado, pasos };
  });

  return actual ? tramos : tramos.filter((t) => t.pasos.length > 0);
}
