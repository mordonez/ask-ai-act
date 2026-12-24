/**
 * Tipos del árbol de reglas.
 *
 * Cada pregunta, cada razón y cada obligación cita el artículo o anexo
 * del Reglamento (UE) 2024/1689 que la sustenta. No añadas ninguna sin
 * su cita.
 */

export interface Opcion {
  id: string;
  texto: string;
  /** Ejemplo o matiz, en una frase corta. */
  ejemplo?: string;
  /** Artículo o punto de anexo que se activa al marcarla. */
  ref?: string;
}

export interface Pregunta {
  id: string;
  /** «una»: se elige y se avanza. «varias»: casillas, con «Ninguna de estas». */
  tipo: "una" | "varias";
  texto: string;
  ayuda?: string;
  opciones: Opcion[];
  /** Por qué se pregunta, en una frase llana. */
  porque: string;
  /** Artículo o anexo que motiva la pregunta. */
  ref: string;
  /** Quién puede saberlo, para cuando la respuesta es «no estoy seguro». */
  consultar: string;
  /** Cómo se dice en el resultado que falta por aclarar, si la pregunta sola no se entiende. */
  aclarar?: string;
}

/** Lo que se contesta en una pantalla. Con `duda`, lo no marcado queda sin saber. */
export interface Respuesta {
  marcadas: string[];
  duda: boolean;
}

/** Respuestas por clave de paso (ver `clavePaso`). */
export type Respuestas = Record<string, Respuesta | undefined>;

export interface Paso {
  clave: string;
  pregunta: Pregunta;
  /** Uso al que se refiere; sin él, la pregunta es sobre toda la empresa. */
  uso?: string;
}

export type Papel = "proveedor" | "responsable" | "importador" | "distribuidor" | "representante";

export type Etiqueta =
  | "uso_prohibido"
  | "alto_riesgo"
  | "modelo_uso_general"
  | "no_determinado"
  | "exencion_justificada"
  | "obligaciones_transparencia"
  | "sin_obligaciones_especificas"
  | "fuera_de_ambito";

export interface Razon {
  texto: string;
  ref: string;
}

/** Una duda por aclarar: qué falta, quién lo sabe y en qué artículo está. */
export interface Pendiente {
  clave: string;
  texto: string;
  consultar: string;
  ref: string;
}

/** Clasificación de un uso de IA, con lo que la justifica. */
export interface Resultado {
  uso: string;
  nombre: string;
  etiqueta: Etiqueta;
  papeles: Papel[];
  razones: Razon[];
  pendientes: Pendiente[];
  /** Usan una herramienta de otra empresa: hay a quién preguntar. */
  deOtraEmpresa: boolean;
  /** Ids del catálogo de `actionPlan.ts`. */
  obligaciones: string[];
}
