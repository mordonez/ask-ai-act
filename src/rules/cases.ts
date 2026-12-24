import type { Respuesta, Respuestas } from "./types";

/** Atajos para escribir casos: lo marcado, «ninguna de estas» y «no estoy seguro». */
export const marca = (...marcadas: string[]): Respuesta => ({ marcadas, duda: false });
export const NINGUNA: Respuesta = { marcadas: [], duda: false };
export const DUDA: Respuesta = { marcadas: [], duda: true };

export const NADA_PROHIBIDO: Respuestas = { prohibido_personas: NINGUNA, prohibido_biometria: NINGUNA };

/**
 * Los 5 casos de la guía 2 de AESIA («Guía práctica y ejemplos para
 * entender el Reglamento de IA», sección 2). La guía dice que todos son
 * de alto riesgo y cita el anexo de cada uno.
 *
 * Las respuestas son una reconstrucción a partir de cada descripción:
 * el documento no rellena un cuestionario. Si una no encaja con el
 * árbol se corrige el caso, salvo que el árbol esté equivocado.
 */
export interface CasoConocido {
  id: string;
  titulo: string;
  fuente: string;
  uso: string;
  respuestas: Respuestas;
  ref: string;
}

export const CASOS_AESIA: CasoConocido[] = [
  {
    id: "biometria_asistencia_trabajo",
    titulo: "Identificación biométrica en el trabajo (control de asistencia)",
    fuente: "Guía 2, sección 2.1 — Anexo III, apartado 1.a (identificación biométrica remota)",
    uso: "biometria",
    ref: "Anexo III, punto 1.a",
    respuestas: {
      ...NADA_PROHIBIDO,
      usos: NINGUNA,
      usos_sensibles: marca("biometria"),
      "biometria/papel": marca("ajena"),
      "biometria/detalle_biometria": marca("identifica"),
      "biometria/perfilado": marca("no"),
      "biometria/influye": marca("si"), // determina el tiempo trabajado
      "biometria/cambio": marca("si"),
      organizacion: marca("privada"),
    },
  },
  {
    id: "promocion_empleados",
    titulo: "Gestión de personal: promoción",
    fuente: "Guía 2, sección 2.2 — Anexo III, apartado 4 (empleo)",
    uso: "plantilla",
    ref: "Anexo III, punto 4.b",
    respuestas: {
      ...NADA_PROHIBIDO,
      usos: NINGUNA,
      usos_sensibles: marca("plantilla"),
      "plantilla/papel": marca("ajena"),
      "plantilla/detalle_plantilla": marca("condiciones"),
      "plantilla/perfilado": marca("si"),
      "plantilla/cambio": marca("si"),
      organizacion: marca("privada"),
    },
  },
  {
    id: "ayudas_sociales",
    titulo: "Predicción de riesgo de exclusión social y acceso a ayudas",
    fuente: "Guía 2, sección 2.3 — Anexo III, apartado 5 (servicios esenciales)",
    uso: "ayudas",
    ref: "Anexo III, punto 5.a",
    respuestas: {
      ...NADA_PROHIBIDO,
      usos: NINGUNA,
      usos_sensibles: marca("ayudas"),
      "ayudas/papel": marca("ajena"),
      "ayudas/detalle_ayudas": marca("prestaciones"),
      "ayudas/perfilado": marca("si"),
      "ayudas/cambio": marca("si"),
      organizacion: marca("publica"),
    },
  },
  {
    id: "bomba_insulina",
    titulo: "Bomba de insulina inteligente",
    fuente: "Guía 2, sección 2.4 — Anexo I, sección A, punto 11 (productos sanitarios)",
    uso: "producto",
    ref: "Anexo I, sección A",
    respuestas: {
      ...NADA_PROHIBIDO,
      usos: NINGUNA,
      usos_sensibles: marca("producto"),
      "producto/papel": marca("venta"),
      "producto/producto": marca("sanitario"),
      "producto/seguridad": marca("si"),
      "producto/terceros": marca("si"),
      "producto/funciones": NINGUNA,
    },
  },
  {
    id: "denuncias_falsas",
    titulo: "Detección de denuncias falsas",
    fuente: "Guía 2, sección 2.5 — Anexo III, apartado 6.c (fiabilidad de las pruebas)",
    uso: "autoridad",
    ref: "Anexo III, punto 6",
    respuestas: {
      ...NADA_PROHIBIDO,
      usos: NINGUNA,
      usos_sensibles: marca("autoridad"),
      "autoridad/papel": marca("ajena"),
      "autoridad/detalle_autoridad": marca("policia"),
      "autoridad/perfilado": marca("no"),
      "autoridad/influye": marca("si"), // la probabilidad orienta la investigación
      "autoridad/cambio": marca("si"),
      organizacion: marca("publica"),
    },
  },
];
