import { PROHIBITED_PRACTICE_QUESTIONS } from "./questions";
import type { Answers } from "./types";

/** Las 9 preguntas de prácticas prohibidas, todas "no" — para componer casos que no las activan. */
export const NOT_PROHIBITED: Answers = Object.fromEntries(PROHIBITED_PRACTICE_QUESTIONS.map((q) => [q.id, "no"]));

/**
 * Respuestas de entrada comunes a los 5 casos: ninguno es una
 * exclusión del art. 2 (no son militares, ni I+D pre-mercado, ni uso
 * personal), ninguno es código abierto, y ninguno es un proveedor de
 * modelo de uso general (son sistemas de aplicación concreta, no
 * modelos GPAI).
 */
export const IN_SCOPE_NOT_GPAI: Answers = {
  exclusion_militar: "no",
  exclusion_investigacion_desarrollo: "no",
  exclusion_uso_personal: "no",
  es_codigo_abierto: "no",
  es_modelo_uso_general: "no",
};

/** Ninguna obligación del art. 50: las guías no la plantean en estos casos. */
const SIN_TRANSPARENCIA: Answers = {
  interactua_con_personas: "no",
  genera_contenido_sintetico: "no",
  transparencia_biometria_emociones: "no",
};

/**
 * Los 5 casos de ejemplo de la guía 2 de AESIA ("Guía práctica y
 * ejemplos para entender el Reglamento de IA", sección 2). La propia
 * guía dice explícitamente: "Todos los casos de uso presentados en
 * esta sección son de alto riesgo." — así que el resultado esperado
 * es siempre `alto_riesgo`, con el Anexo y apartado citados en la
 * propia guía.
 *
 * `answers` es una reconstrucción razonable de cómo respondería el
 * wizard a partir de la descripción de cada caso en el PDF — no viene
 * literalmente del documento (el documento no rellena un cuestionario
 * como el nuestro). Si en el futuro se detecta que alguna respuesta
 * reconstruida no encaja con el árbol, se corrige el caso, no el
 * árbol, salvo que el árbol esté realmente equivocado.
 */

export interface KnownCase {
  id: string;
  title: string;
  source: string;
  answers: Answers;
  expectedLabel: "alto_riesgo";
  expectedLegalRefContains: string;
}

export const KNOWN_CASES: KnownCase[] = [
  {
    id: "biometria_asistencia_trabajo",
    title: "Identificación biométrica en el trabajo (control de asistencia)",
    source: "Guía 2, sección 2.1 — Anexo III, apartado 1 (Biometría), subapartado a (identificación biométrica remota)",
    answers: {
      ...IN_SCOPE_NOT_GPAI,
      es_sistema_ia: "si",
      ...NOT_PROHIBITED,
      ...SIN_TRANSPARENCIA,
      anexo_i: "no",
      anexo_iii: "si",
      realiza_perfilado: "no",
      influye_materialmente: "si", // determina directamente el tiempo trabajado registrado
    },
    expectedLabel: "alto_riesgo",
    expectedLegalRefContains: "Anexo III",
  },
  {
    id: "promocion_empleados",
    title: "Gestión de personal — Promoción",
    source: "Guía 2, sección 2.2 — Anexo III, apartado 4 (Empleo, gestión de trabajadores y autoempleo)",
    answers: {
      ...IN_SCOPE_NOT_GPAI,
      es_sistema_ia: "si",
      ...NOT_PROHIBITED,
      ...SIN_TRANSPARENCIA,
      anexo_i: "no",
      anexo_iii: "si",
      realiza_perfilado: "si", // evalúa parámetros de la persona empleada
    },
    expectedLabel: "alto_riesgo",
    expectedLegalRefContains: "Anexo III",
  },
  {
    id: "ayudas_sociales",
    title: "Predicción de riesgo de exclusión social y acceso a ayudas",
    source: "Guía 2, sección 2.3 — Anexo III, apartado 5 (Acceso a servicios públicos y privados esenciales)",
    answers: {
      ...IN_SCOPE_NOT_GPAI,
      es_sistema_ia: "si",
      ...NOT_PROHIBITED,
      ...SIN_TRANSPARENCIA,
      anexo_i: "no",
      anexo_iii: "si",
      realiza_perfilado: "si", // datos de la unidad familiar
    },
    expectedLabel: "alto_riesgo",
    expectedLegalRefContains: "Anexo III",
  },
  {
    id: "bomba_insulina",
    title: "Bomba de insulina inteligente",
    source: "Guía 2, sección 2.4 — Anexo I, apartado A, subapartado 11 (Productos sanitarios)",
    answers: {
      ...IN_SCOPE_NOT_GPAI,
      es_sistema_ia: "si",
      ...NOT_PROHIBITED,
      ...SIN_TRANSPARENCIA,
      anexo_i: "si", // decide la dosis: componente de seguridad de un producto sanitario
    },
    expectedLabel: "alto_riesgo",
    expectedLegalRefContains: "Anexo I",
  },
  {
    id: "denuncias_falsas",
    title: "Detección de denuncias falsas",
    source:
      "Guía 2, sección 2.5 — Anexo III, apartado 6.c (Garantía del cumplimiento del Derecho — evaluar la fiabilidad de pruebas)",
    answers: {
      ...IN_SCOPE_NOT_GPAI,
      es_sistema_ia: "si",
      ...NOT_PROHIBITED,
      ...SIN_TRANSPARENCIA,
      anexo_i: "no",
      anexo_iii: "si",
      realiza_perfilado: "no",
      influye_materialmente: "si", // la probabilidad calculada orienta directamente la investigación
    },
    expectedLabel: "alto_riesgo",
    expectedLegalRefContains: "Anexo III",
  },
];
