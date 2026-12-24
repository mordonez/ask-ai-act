/**
 * Fechas de aplicación de las obligaciones de alto riesgo: art. 113,
 * párrafo tercero, letra c), en la redacción del Reglamento (UE)
 * 2026/1744. Ojo: `sources/reglamento_ue_2024_1689_es.txt` es el texto
 * original de 2024 y trae las fechas antiguas (2 de agosto de 2026 y
 * de 2027); no sirve para comprobar estas.
 *
 * Comprobadas el 24 de diciembre de 2026 con la versión consolidada
 * que reproduce https://aicontext.eu/en/eu-ai-act/article/113
 * (EUR-Lex no admite lectura automática). La pantalla de inicio y el plan de
 * acción las toman de aquí para que no puedan contradecirse.
 */
export const APLICACION_ALTO_RIESGO = {
  anexoIII: "2 de diciembre de 2027",
  anexoI: "2 de agosto de 2028",
} as const;
