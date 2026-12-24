import {
  DETALLES,
  NOMBRE_USO,
  Q_ABIERTO,
  Q_CAMBIO,
  Q_DEFENSA,
  Q_ES_IA,
  Q_FECHA_MODELO,
  Q_FUNCIONES,
  Q_GENERAL,
  Q_INFLUYE,
  Q_INTERMEDIARIO,
  Q_ORGANIZACION,
  Q_PAPEL,
  Q_PARECE_REAL,
  Q_PERFILADO,
  Q_PRODUCTO,
  Q_PROHIBIDO_BIOMETRIA,
  Q_PROHIBIDO_PERSONAS,
  Q_REDACTA,
  Q_REVISION_EDITORIAL,
  Q_SEGURIDAD,
  Q_SISTEMICO,
  Q_TAREA_MENOR,
  Q_TERCEROS,
  Q_USO_CIVIL,
  Q_USOS,
  Q_USOS_SENSIBLES,
} from "./questions";
import type { Etiqueta, Papel, Paso, Pendiente, Pregunta, Razon, Respuesta, Respuestas, Resultado } from "./types";

/**
 * Árbol de reglas: la única pieza que decide. Es puro (sin DOM ni red)
 * y está contrastado con `sources/reglamento_consolidado_es.txt`.
 *
 * Las reglas son generadores: piden una pregunta con `yield` y siguen
 * con su respuesta. `recorrer()` las ejecuta con lo contestado hasta
 * ahora y se para en la primera pregunta sin respuesta.
 *
 * Si algo no se sabe, no se supone: la duda va a `pendientes`, lo que
 * no depende de ella se mantiene, y la etiqueta queda en
 * «no_determinado» solo cuando la duda impide concluir.
 */

/** Citas que el plan y el resultado reconocen para explicar una situación concreta. */
export const REF_CAMBIO = "art. 25.1";
export const REF_MODELO_ANTERIOR = "art. 111.3";

type Reglas<T> = Generator<Paso, T, Respuesta>;

export interface Evaluacion {
  /** Un resultado por uso y uno por cada práctica prohibida marcada. */
  resultados: Resultado[];
  /** Dudas que no son de un uso concreto, sino de toda la empresa. */
  pendientes: Pendiente[];
}

export interface Recorrido {
  /** Pasos ya contestados, en orden. */
  hechos: Paso[];
  /** La siguiente pregunta; sin ella, hay `evaluacion`. */
  actual?: Paso;
  evaluacion?: Evaluacion;
}

export function clavePaso(pregunta: Pregunta, uso?: string): string {
  return uso ? `${uso}/${pregunta.id}` : pregunta.id;
}

function paso(pregunta: Pregunta, uso?: string): Paso {
  return { clave: clavePaso(pregunta, uso), pregunta, uso };
}

function pendiente(pregunta: Pregunta, uso?: string): Pendiente {
  const { aclarar, texto, consultar, ref } = pregunta;
  return { clave: clavePaso(pregunta, uso), texto: aclarar ?? texto, consultar, ref };
}

/** Respuesta a una pregunta de elegir una: el id elegido, o undefined si hay duda. */
function elegida(respuesta: Respuesta): string | undefined {
  return respuesta.marcadas[0];
}

function razonesDe(pregunta: Pregunta, respuesta: Respuesta): Razon[] {
  return pregunta.opciones.flatMap((o) =>
    o.ref && respuesta.marcadas.includes(o.id) ? [{ texto: o.texto, ref: o.ref }] : [],
  );
}

const PAPELES: Record<string, Papel[]> = {
  ajena: ["responsable"],
  propia: ["proveedor", "responsable"],
  venta: ["proveedor"],
  ambas: ["proveedor", "responsable"],
};

/** Lo que se va sabiendo de un uso mientras se recorren sus reglas. */
interface Expediente {
  uso: string;
  papeles: Papel[];
  razones: Razon[];
  pendientes: Pendiente[];
  deOtraEmpresa: boolean;
  obligaciones: string[];
}

function cerrar(exp: Expediente, etiqueta: Etiqueta): Resultado {
  return { ...exp, nombre: NOMBRE_USO[exp.uso] ?? exp.uso, etiqueta, obligaciones: [...new Set(exp.obligaciones)] };
}

/** «exento»: está en el Anexo III, pero el art. 6.3 lo saca del alto riesgo. */
type Riesgo = "alto" | "exento" | "no" | "duda";

const esAnexoIII = (ref: string) => ref.startsWith("Anexo III");
const esInfraestructura = (ref: string) => ref === "Anexo III, punto 2";

/** Anexo III con el filtro del art. 6.3. */
function* riesgoAnexoIII(exp: Expediente, detalle: Pregunta): Reglas<Riesgo> {
  const respuesta = yield paso(detalle, exp.uso);
  const razones = razonesDe(detalle, respuesta);
  const enAnexo = razones.some((r) => esAnexoIII(r.ref));
  exp.razones.push(...razones);
  // Lo no marcado sigue en duda aunque lo marcado ya baste para concluir.
  if (respuesta.duda) exp.pendientes.push(pendiente(detalle, exp.uso));
  if (respuesta.marcadas.includes("protegidos")) {
    exp.razones.push({
      texto: "Es una lectura prudente: la edad y el sexo pueden contar como rasgos protegidos",
      ref: "Anexo III, punto 1.b",
    });
  }
  if (!enAnexo) return respuesta.duda ? "duda" : "no";

  const perfilado = elegida(yield paso(Q_PERFILADO, exp.uso));
  if (perfilado === "si") {
    exp.razones.push({ texto: "Elabora perfiles de personas, así que siempre es de alto riesgo", ref: "art. 6.3" });
    return "alto";
  }
  if (!perfilado) {
    exp.pendientes.push(pendiente(Q_PERFILADO, exp.uso));
    return "duda";
  }

  const influye = elegida(yield paso(Q_INFLUYE, exp.uso));
  if (influye === "si") {
    // Lectura prudente (ver ADR 0002): el art. 6.3 puede leerse como que
    // basta con cumplir una de las cuatro condiciones, aunque influya.
    exp.razones.push({
      texto:
        "Pesa en la decisión final. Es una lectura prudente: si solo hiciera una tarea menor, un abogado podría defender que no es de alto riesgo",
      ref: "art. 6.3",
    });
    return "alto";
  }
  if (!influye) {
    exp.pendientes.push(pendiente(Q_INFLUYE, exp.uso));
    return "duda";
  }

  const tareas = yield paso(Q_TAREA_MENOR, exp.uso);
  if (tareas.marcadas.length > 0) {
    exp.razones.push(...razonesDe(Q_TAREA_MENOR, tareas));
    if (exp.papeles.includes("proveedor")) exp.obligaciones.push("documentar_exclusion");
    else if (exp.papeles.includes("responsable")) exp.obligaciones.push("pedir_evaluacion");
    return respuesta.duda ? "duda" : "exento";
  }
  if (tareas.duda) {
    exp.pendientes.push(pendiente(Q_TAREA_MENOR, exp.uso));
    return "duda";
  }
  exp.razones.push({ texto: "No encaja en ninguna de las cuatro tareas menores que quedan fuera", ref: "art. 6.3" });
  return "alto";
}

/** Anexo I: condiciones acumulativas del art. 6.1. El filtro del 6.3 no le alcanza. */
function* riesgoAnexoI(exp: Expediente): Reglas<Riesgo> {
  const producto = yield paso(Q_PRODUCTO, exp.uso);
  if (producto.marcadas.length === 0 && !producto.duda) return "no";
  const dudas = producto.duda ? [pendiente(Q_PRODUCTO, exp.uso)] : [];
  let seguro = producto.marcadas.length > 0;

  for (const pregunta of [Q_SEGURIDAD, Q_TERCEROS]) {
    const respuesta = elegida(yield paso(pregunta, exp.uso));
    if (respuesta === "no") {
      exp.razones.push({
        texto:
          pregunta === Q_SEGURIDAD
            ? "La seguridad del producto no depende de esta IA"
            : "El producto no necesita la aprobación de un organismo independiente",
        ref: pregunta.ref,
      });
      return "no";
    }
    if (!respuesta) {
      dudas.push(pendiente(pregunta, exp.uso));
      seguro = false;
    }
  }
  exp.razones.push(...razonesDe(Q_PRODUCTO, producto));
  exp.pendientes.push(...dudas);
  return seguro ? "alto" : "duda";
}

function obligacionesAltoRiesgo(papeles: Papel[], refs: string[]): string[] {
  const anexoIII = refs.some(esAnexoIII);
  const decideSobrePersonas = refs.some((r) => esAnexoIII(r) && !esInfraestructura(r));

  const ids: string[] = [];
  if (papeles.includes("proveedor")) {
    ids.push("riesgos", "datos", "documentacion", "eventos", "instrucciones", "diseno_supervision", "precision");
    ids.push("calidad", "conformidad", ...(anexoIII ? ["registro_ue"] : []), "vigilancia");
  }
  if (papeles.includes("responsable")) {
    ids.push("usar_bien", "supervision", "datos_entrada", "vigilar_uso", "guardar_registros", "avisar_plantilla");
    ids.push(...(decideSobrePersonas ? ["avisar_afectados", "explicar"] : []), "proteccion_datos");
  }
  if (papeles.includes("importador")) ids.push("importar");
  if (papeles.includes("distribuidor")) ids.push("distribuir");
  if (papeles.includes("representante")) ids.push("representar");
  return ids;
}

/**
 * Art. 50: 50.1 y 50.2 obligan al proveedor; 50.3 y 50.4, a quien usa
 * el sistema. Se suma al alto riesgo (art. 50.6). A quien solo cuenta
 * como proveedor por el art. 25.1 le tocan las obligaciones del art. 16,
 * que no incluyen las del 50: siguen siendo de quien la creó (`laCrea`).
 */
function* transparencia(exp: Expediente, laCrea: boolean): Reglas<{ aplica: boolean; duda: boolean }> {
  const ids: string[] = [];
  const dudas: Pendiente[] = [];
  const toca = (id: string, texto: string, ref: string) => {
    ids.push(id);
    exp.razones.push({ texto, ref });
  };

  if (laCrea) {
    let hace: string[] = [];
    if (exp.uso === "informar") {
      hace = ["genera"]; // Lo dice la propia tarjeta.
    } else {
      const pregunta = exp.uso === "chatbot" ? Q_REDACTA : Q_FUNCIONES;
      const respuesta = yield paso(pregunta, exp.uso);
      if (pregunta === Q_REDACTA) hace = ["habla", ...(elegida(respuesta) === "si" ? ["genera"] : [])];
      else hace = respuesta.marcadas;
      if (respuesta.duda) dudas.push(pendiente(pregunta, exp.uso));
    }
    if (hace.includes("habla")) toca("avisar_ia", "Conversa directamente con la gente", "art. 50.1");
    if (hace.includes("genera")) toca("marcar_contenido", "Crea textos, imágenes, audio o vídeo", "art. 50.2");
  }

  if (exp.papeles.includes("responsable")) {
    if (exp.uso === "imagenes") {
      const real = elegida(yield paso(Q_PARECE_REAL, exp.uso));
      if (real === "si") toca("avisar_ultrafalsificacion", "Lo que creáis puede parecer auténtico", "art. 50.4");
      if (!real) dudas.push(pendiente(Q_PARECE_REAL, exp.uso));
    }
    if (exp.uso === "informar") {
      const revision = elegida(yield paso(Q_REVISION_EDITORIAL, exp.uso));
      if (revision === "no") toca("avisar_texto", "Se publica sin que nadie lo revise y responda", "art. 50.4");
      if (!revision) dudas.push(pendiente(Q_REVISION_EDITORIAL, exp.uso));
    }
    // Sale del detalle de biometría: emociones y agrupar por rasgos.
    const expuestas = ["art. 50.3", "Anexo III, punto 1.b", "Anexo III, punto 1.c"];
    if (exp.razones.some((r) => expuestas.includes(r.ref))) ids.push("avisar_biometria");
    if (exp.uso === "chatbot" && !exp.papeles.includes("proveedor")) exp.obligaciones.push("comprobar_chatbot");
  }

  exp.obligaciones.push(...ids);
  exp.pendientes.push(...dudas);
  return { aplica: ids.length > 0, duda: dudas.length > 0 };
}

function* clasificarModelo(exp: Expediente): Reglas<Resultado> {
  exp.papeles = ["proveedor"];
  const general = elegida(yield paso(Q_GENERAL, exp.uso));
  if (general === "no") {
    // El art. 4 obliga a quien ofrece o usa sistemas, no modelos sueltos.
    exp.razones.push({
      texto: "El modelo hace una sola tarea. Si lo usáis dentro de un programa, marcad también ese uso",
      ref: "art. 3.63",
    });
    return cerrar(exp, "sin_obligaciones_especificas");
  }
  if (!general) {
    exp.pendientes.push(pendiente(Q_GENERAL, exp.uso));
    return cerrar(exp, "no_determinado");
  }

  exp.razones.push({ texto: "Publicáis un modelo que sirve para muchas tareas", ref: "art. 3.63" });
  const fecha = elegida(yield paso(Q_FECHA_MODELO, exp.uso));
  if (fecha === "sin_publicar") {
    exp.razones.push({
      texto:
        "Todavía no está publicado. Las obligaciones empiezan el día que lo publiquéis: repetid esto antes. Si va a ser de los más potentes, hay que avisar ya a la Comisión Europea",
      ref: "arts. 2.8 y 52.1",
    });
    return cerrar(exp, "fuera_de_ambito");
  }
  if (fecha === "antes") {
    exp.razones.push({ texto: "Se publicó antes del 2 de agosto de 2025: hay más plazo", ref: REF_MODELO_ANTERIOR });
  }
  if (!fecha) exp.pendientes.push(pendiente(Q_FECHA_MODELO, exp.uso));

  const sistemico = elegida(yield paso(Q_SISTEMICO, exp.uso));
  let abierto: string | undefined = "no";
  if (sistemico !== "si") {
    abierto = elegida(yield paso(Q_ABIERTO, exp.uso));
    if (!abierto) exp.pendientes.push(pendiente(Q_ABIERTO, exp.uso));
  }
  if (!sistemico) exp.pendientes.push(pendiente(Q_SISTEMICO, exp.uso));

  if (abierto === "si") {
    exp.razones.push({
      texto: sistemico
        ? "Al ser abierto, os libráis de dos de las cuatro obligaciones"
        : "Al ser abierto, os libraríais de dos de las cuatro obligaciones, salvo que sea de los más potentes",
      ref: "art. 53.2",
    });
  }
  // Con la exención en duda, estas dos quedan en pendientes y no se dan por seguras.
  if (abierto === "no") exp.obligaciones.push("modelo_documentacion", "modelo_integradores");
  exp.obligaciones.push("modelo_autor", "modelo_resumen");
  if (sistemico === "si") {
    exp.razones.push({ texto: "Es de los más potentes: riesgo sistémico", ref: "art. 51" });
    exp.obligaciones.push("modelo_notificar", "modelo_sistemico");
  }
  return cerrar(exp, "modelo_uso_general");
}

function* clasificarUso(uso: string): Reglas<Resultado> {
  const exp: Expediente = { uso, papeles: [], razones: [], pendientes: [], deOtraEmpresa: false, obligaciones: [] };

  if (uso === "modelo") return yield* clasificarModelo(exp);

  if (uso === "otro") {
    const esIA = elegida(yield paso(Q_ES_IA, uso));
    if (esIA === "no") {
      exp.razones.push({ texto: "Solo sigue reglas fijas escritas por personas", ref: "art. 3.1" });
      return cerrar(exp, "fuera_de_ambito");
    }
    if (!esIA) {
      exp.pendientes.push(pendiente(Q_ES_IA, uso));
      return cerrar(exp, "no_determinado");
    }
  }

  const origen = elegida(yield paso(Q_PAPEL, uso));
  if (origen === "desarrollo") {
    exp.razones.push({
      texto:
        "Está en desarrollo o es solo para investigar. Si la probáis con gente real o le dais otro uso, repetid esto",
      ref: "arts. 2.6 y 2.8",
    });
    return cerrar(exp, "fuera_de_ambito");
  }
  if (origen === "intermediario") {
    const respuesta = yield paso(Q_INTERMEDIARIO, uso);
    exp.papeles = respuesta.marcadas as Papel[];
    if (respuesta.duda || exp.papeles.length === 0) exp.pendientes.push(pendiente(Q_INTERMEDIARIO, uso));
  } else if (origen) {
    exp.papeles = PAPELES[origen] ?? [];
  } else {
    exp.pendientes.push(pendiente(Q_PAPEL, uso));
  }

  exp.deOtraEmpresa =
    origen === "ajena" || origen === "ambas" || (origen === "intermediario" && exp.papeles.includes("responsable"));

  const detalle = DETALLES[uso];
  let riesgo: Riesgo = "no";
  if (uso === "producto") riesgo = yield* riesgoAnexoI(exp);
  else if (detalle) riesgo = yield* riesgoAnexoIII(exp, detalle);

  const refs = exp.razones.map((r) => r.ref);
  // Alto riesgo solo por la sección B del Anexo I: del Reglamento, casi nada más se le aplica (art. 2.2).
  if (riesgo === "alto" && uso === "producto" && !refs.includes("Anexo I, sección A")) {
    exp.obligaciones.push("norma_sectorial");
    return cerrar(exp, "alto_riesgo");
  }

  const laCrea = exp.papeles.includes("proveedor");
  // Art. 25.1: cambiar el uso, la marca o modificarla a fondo convierte en proveedor a quien la usa, importa o revende.
  const puedeCambiarla = exp.papeles.some((p) => p !== "proveedor" && p !== "representante");
  if (riesgo === "alto" && puedeCambiarla && !laCrea) {
    const cambio = elegida(yield paso(Q_CAMBIO, uso));
    if (cambio === "no") {
      exp.papeles = ["proveedor", ...exp.papeles];
      exp.razones.push({
        texto:
          "Al darle un uso para el que no se hizo, ponerle vuestra marca o modificarla a fondo, la ley os trata como si la hubierais fabricado: por eso hay tantas tareas",
        ref: REF_CAMBIO,
      });
      if (origen === "ajena") exp.obligaciones.push("cambiar_herramienta");
    }
    if (!cambio) exp.pendientes.push(pendiente(Q_CAMBIO, uso));
  }

  const usaOProvee = exp.papeles.includes("proveedor") || exp.papeles.includes("responsable");
  if (usaOProvee) exp.obligaciones.push("formacion");
  const avisos = yield* transparencia(exp, laCrea);
  if (riesgo === "alto") {
    if (exp.papeles.length > 0) exp.obligaciones.push(...obligacionesAltoRiesgo(exp.papeles, refs));
    return cerrar(exp, "alto_riesgo");
  }
  const papelEnDuda = exp.pendientes.some((p) => p.clave === clavePaso(Q_INTERMEDIARIO, uso));
  if (riesgo === "duda" || exp.papeles.length === 0 || papelEnDuda) return cerrar(exp, "no_determinado");
  if (riesgo === "exento" && exp.papeles.includes("proveedor")) return cerrar(exp, "exencion_justificada");
  if (avisos.aplica) return cerrar(exp, "obligaciones_transparencia");
  return cerrar(exp, avisos.duda ? "no_determinado" : "sin_obligaciones_especificas");
}

/**
 * Art. 2.3: solo queda fuera lo exclusivamente militar o de seguridad
 * nacional. Si hay más usos se añaden a `usos` y se evalúan como los demás.
 */
function* clasificarDefensa(usos: string[], pendientes: Pendiente[]): Reglas<Resultado | undefined> {
  const uso = "defensa";
  const exp: Expediente = { uso, papeles: [], razones: [], pendientes: [], deOtraEmpresa: false, obligaciones: [] };
  const soloDefensa = elegida(yield paso(Q_DEFENSA, uso));
  if (soloDefensa === "si") {
    exp.razones.push({ texto: "Es exclusivamente para defensa o seguridad nacional", ref: "art. 2.3" });
    return cerrar(exp, "fuera_de_ambito");
  }
  if (!soloDefensa) {
    exp.pendientes.push(pendiente(Q_DEFENSA, uso));
    return cerrar(exp, "no_determinado");
  }

  const civiles = yield paso(Q_USO_CIVIL, uso);
  if (civiles.marcadas.length === 0) {
    exp.pendientes.push(pendiente(Q_USO_CIVIL, uso));
    return cerrar(exp, "no_determinado");
  }
  usos.push(...civiles.marcadas.filter((u) => !usos.includes(u)));
  if (civiles.duda) pendientes.push(pendiente(Q_USO_CIVIL, uso));
  return undefined;
}

/** Cada práctica marcada es un resultado propio: manda sobre el resto. */
function prohibidas(pregunta: Pregunta, respuesta: Respuesta): Resultado[] {
  return pregunta.opciones
    .filter((o) => respuesta.marcadas.includes(o.id))
    .map((o) => ({
      uso: `prohibido_${o.id}`,
      nombre: o.texto,
      etiqueta: "uso_prohibido",
      papeles: [],
      razones: [{ texto: "Es una práctica prohibida en toda la Unión Europea", ref: o.ref ?? pregunta.ref }],
      pendientes: [],
      deOtraEmpresa: false,
      obligaciones: ["parar"],
    }));
}

/** Art. 27 y registro del sector público: dependen de qué organización sois. */
function* sectorPublico(resultados: Resultado[], pendientes: Pendiente[]): Reglas<void> {
  const afectados = resultados.filter(
    (r) =>
      r.etiqueta === "alto_riesgo" &&
      r.papeles.includes("responsable") &&
      r.razones.some((z) => esAnexoIII(z.ref) && !esInfraestructura(z.ref)),
  );
  if (afectados.length === 0) return;

  const tipo = elegida(yield paso(Q_ORGANIZACION));
  if (!tipo) pendientes.push(pendiente(Q_ORGANIZACION));
  for (const r of afectados) {
    const creditoOSeguros = r.razones.some((z) => ["Anexo III, punto 5.b", "Anexo III, punto 5.c"].includes(z.ref));
    if (creditoOSeguros || tipo === "publica" || tipo === "servicio_publico") r.obligaciones.push("impacto_derechos");
    if (tipo === "publica") r.obligaciones.push("registro_publico");
  }
}

function* evaluarEmpresa(): Reglas<Evaluacion> {
  const pendientes: Pendiente[] = [];
  const usos: string[] = [];
  for (const pregunta of [Q_USOS, Q_USOS_SENSIBLES]) {
    const respuesta = yield paso(pregunta);
    // En el orden de la lista, no en el que se marcaron.
    usos.push(...pregunta.opciones.map((o) => o.id).filter((id) => respuesta.marcadas.includes(id)));
    if (respuesta.duda) pendientes.push(pendiente(pregunta));
  }

  const resultados: Resultado[] = [];
  // `usos` puede crecer dentro del bucle: la defensa, que va la última, añade sus usos civiles.
  for (const uso of usos) {
    const r = uso === "defensa" ? yield* clasificarDefensa(usos, pendientes) : yield* clasificarUso(uso);
    if (r) resultados.push(r);
  }

  // Si nada entra en el Reglamento, el art. 5 tampoco se aplica.
  if (pendientes.length > 0 || resultados.some((r) => r.etiqueta !== "fuera_de_ambito")) {
    for (const pregunta of [Q_PROHIBIDO_PERSONAS, Q_PROHIBIDO_BIOMETRIA]) {
      const respuesta = yield paso(pregunta);
      resultados.push(...prohibidas(pregunta, respuesta));
      if (respuesta.duda) pendientes.push(pendiente(pregunta));
    }
  }

  yield* sectorPublico(resultados, pendientes);
  return { resultados, pendientes };
}

export function recorrer(respuestas: Respuestas): Recorrido {
  const hechos: Paso[] = [];
  const reglas = evaluarEmpresa();
  let turno = reglas.next();
  while (!turno.done) {
    const respuesta = respuestas[turno.value.clave];
    if (!respuesta) return { hechos, actual: turno.value };
    hechos.push(turno.value);
    turno = reglas.next(respuesta);
  }
  return { hechos, evaluacion: turno.value };
}
