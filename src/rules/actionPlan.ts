import { clavePaso, type Evaluacion, REF_MODELO_ANTERIOR } from "./classify";
import { APLICACION_ALTO_RIESGO, PLAZO_MODELOS_ANTERIORES } from "./fechas";
import { Q_FECHA_MODELO } from "./questions";
import type { Pendiente, Resultado } from "./types";

/**
 * De la clasificación al plan: qué hay que hacer, para cuándo y en qué
 * artículo está. Es texto fijo por obligación, no lo redacta ningún
 * modelo. `classify.ts` decide qué obligaciones tocan; aquí solo se
 * explican, se juntan las repetidas y se ordenan.
 */

/** «ya»: exigible hoy. «consejo»: no lo exige el Reglamento, pero conviene. */
export type Plazo = "ya" | "modelo_duda" | "modelo" | "anexoIII" | "anexoI" | "consejo";

interface Obligacion {
  titulo: string;
  como: string;
  ref: string;
  plazo: "ya" | "modelo" | "alto_riesgo" | "consejo";
}

export const OBLIGACIONES: Record<string, Obligacion> = {
  parar: {
    titulo: "Dejad de usarla para esto y consultadlo con un abogado",
    como: "Hay excepciones, pero son muy pocas. Guardad por escrito qué hacía y cuándo la habéis parado.",
    ref: "art. 5",
    plazo: "ya",
  },
  avisar_ia: {
    titulo: "Haced que la IA avise de que es una IA",
    como: "Que lo diga al empezar la conversación, con palabras claras. Solo os libráis si salta a la vista.",
    ref: "art. 50.1",
    plazo: "ya",
  },
  marcar_contenido: {
    titulo: "Añadid una marca técnica a lo que crea la IA",
    como: "Una marca que los programas puedan leer. Si usáis el modelo de otra empresa, preguntadle si ya la pone y comprobad que se conserva.",
    ref: "art. 50.2",
    plazo: "ya",
  },
  avisar_biometria: {
    titulo: "Avisad a las personas a las que analiza",
    como: "Un cartel o un mensaje visible, antes de que empiece, que explique qué detecta y para qué.",
    ref: "art. 50.3",
    plazo: "ya",
  },
  avisar_ultrafalsificacion: {
    titulo: "Decid que esas imágenes, vídeos o voces están hechos con IA",
    como: "Con un texto visible junto al contenido desde la primera vez que se ve. En obras artísticas o de humor basta una mención que no moleste.",
    ref: "art. 50.4",
    plazo: "ya",
  },
  avisar_texto: {
    titulo: "Decid que esos textos están escritos con IA",
    como: "Una línea visible en cada publicación. La alternativa: que una persona revise el fondo y alguien responda de lo publicado.",
    ref: "art. 50.4",
    plazo: "ya",
  },
  formacion: {
    titulo: "Enseñad a usar bien la IA a quien la maneja",
    como: "Una sesión y una guía corta: qué puede fallar, qué datos no meter y qué revisar siempre. No hace falta ningún certificado. Apuntad qué habéis hecho y cuándo.",
    ref: "art. 4",
    plazo: "ya",
  },
  modelo_documentacion: {
    titulo: "Preparad la documentación técnica del modelo",
    como: "Cómo se entrenó, cómo se probó y con qué resultados. El anexo XI dice qué debe incluir.",
    ref: "art. 53.1.a",
    plazo: "modelo",
  },
  modelo_integradores: {
    titulo: "Dad información a quien use el modelo en sus productos",
    como: "Qué puede hacer, qué límites tiene y lo que pide el anexo XII.",
    ref: "art. 53.1.b",
    plazo: "modelo",
  },
  modelo_autor: {
    titulo: "Fijad cómo respetáis los derechos de autor",
    como: "Una política escrita que incluya cómo detectáis a quien no quiere que se use su obra.",
    ref: "art. 53.1.c",
    plazo: "modelo",
  },
  modelo_resumen: {
    titulo: "Publicad un resumen de los datos de entrenamiento",
    como: "Con la plantilla de la Oficina Europea de IA.",
    ref: "art. 53.1.d",
    plazo: "modelo",
  },
  modelo_notificar: {
    titulo: "Avisad a la Comisión Europea de que es de los más potentes",
    como: "En un máximo de dos semanas desde que lo sea o se sepa que lo será. Si ya os ha designado ella, no hace falta.",
    ref: "art. 52.1",
    plazo: "modelo",
  },
  modelo_sistemico: {
    titulo: "Evaluad y reducid los riesgos a gran escala",
    como: "Pruebas del modelo, ciberseguridad y aviso de incidentes graves a la Oficina Europea de IA.",
    ref: "art. 55",
    plazo: "modelo",
  },

  /* Alto riesgo: quien usa el sistema (art. 26 y 27) */
  usar_bien: {
    titulo: "Usadla como dicen sus instrucciones",
    como: "Pedidlas al proveedor si no las tenéis y repartidlas a quien la maneja.",
    ref: "art. 26.1",
    plazo: "alto_riesgo",
  },
  supervision: {
    titulo: "Poned a una persona al mando",
    como: "Alguien con nombre y apellidos, formación y autoridad para corregir o parar a la IA.",
    ref: "art. 26.2",
    plazo: "alto_riesgo",
  },
  datos_entrada: {
    titulo: "Cuidad los datos que le dais",
    como: "Que sean los adecuados y representen bien a las personas a las que afecta.",
    ref: "art. 26.4",
    plazo: "alto_riesgo",
  },
  vigilar_uso: {
    titulo: "Vigilad cómo funciona y avisad si algo va mal",
    como: "Si veis un riesgo, dejad de usarla y avisad al proveedor y a la autoridad. Los incidentes graves, de inmediato.",
    ref: "art. 26.5",
    plazo: "alto_riesgo",
  },
  guardar_registros: {
    titulo: "Guardad los registros al menos seis meses",
    como: "Los que la herramienta genera sola. Preguntad al proveedor dónde quedan.",
    ref: "art. 26.6",
    plazo: "alto_riesgo",
  },
  avisar_plantilla: {
    titulo: "Si se usa en el trabajo, avisad antes a la plantilla",
    como: "A las personas afectadas y a sus representantes, antes de empezar a usarla.",
    ref: "art. 26.7",
    plazo: "alto_riesgo",
  },
  avisar_afectados: {
    titulo: "Avisad a las personas sobre las que ayuda a decidir",
    como: "Por ejemplo, en la propia oferta de empleo o en el formulario de solicitud.",
    ref: "art. 26.11",
    plazo: "alto_riesgo",
  },
  explicar: {
    titulo: "Preparaos para explicar las decisiones",
    como: "Quien salga perjudicado puede pedir que le expliquéis qué papel tuvo la IA y qué pesó en la decisión.",
    ref: "art. 86",
    plazo: "alto_riesgo",
  },
  proteccion_datos: {
    titulo: "Aprovechad la información del proveedor para vuestra evaluación de protección de datos",
    como: "Si el RGPD os obliga a hacerla. Ese deber ya existe hoy, no espera a la fecha del Reglamento de IA.",
    ref: "art. 26.9",
    plazo: "alto_riesgo",
  },
  impacto_derechos: {
    titulo: "Evaluad el impacto en los derechos de las personas",
    como: "Antes del primer uso: a quién afecta, qué puede salir mal y qué haréis entonces. El resultado se envía a la autoridad.",
    ref: "art. 27",
    plazo: "alto_riesgo",
  },
  registro_publico: {
    titulo: "Registrad su uso en la base de datos europea",
    como: "Es obligatorio para administraciones y organismos públicos. Si el sistema no está registrado, no se puede usar.",
    ref: "art. 49.3",
    plazo: "alto_riesgo",
  },

  /* Alto riesgo: quien lo crea (arts. 8 a 17, 43 a 49 y 72 a 73) */
  riesgos: {
    titulo: "Gestionad los riesgos durante toda la vida del sistema",
    como: "Identificarlos, reducirlos, probar y repetir. Es la base de todo lo demás: empezad por aquí.",
    ref: "art. 9",
    plazo: "alto_riesgo",
  },
  datos: {
    titulo: "Controlad la calidad de los datos",
    como: "De dónde salen, si son representativos y qué sesgos pueden tener.",
    ref: "art. 10",
    plazo: "alto_riesgo",
  },
  documentacion: {
    titulo: "Escribid la documentación técnica",
    como: "El anexo IV dice qué incluir. Las pymes podrán usar un formulario simplificado.",
    ref: "art. 11",
    plazo: "alto_riesgo",
  },
  eventos: {
    titulo: "Haced que el sistema guarde un registro automático",
    como: "Para poder reconstruir qué pasó si algo falla.",
    ref: "art. 12",
    plazo: "alto_riesgo",
  },
  instrucciones: {
    titulo: "Dad instrucciones claras a quien lo use",
    como: "Qué hace, qué no, cuánto acierta y cómo supervisarlo.",
    ref: "art. 13",
    plazo: "alto_riesgo",
  },
  diseno_supervision: {
    titulo: "Diseñadlo para que una persona pueda controlarlo",
    como: "Entender lo que hace, corregirlo y pararlo.",
    ref: "art. 14",
    plazo: "alto_riesgo",
  },
  precision: {
    titulo: "Comprobad que acierta, aguanta fallos y es seguro",
    como: "Medid la precisión y protegedlo de errores y ataques.",
    ref: "art. 15",
    plazo: "alto_riesgo",
  },
  calidad: {
    titulo: "Montad un sistema de gestión de la calidad",
    como: "Por escrito y a la medida de vuestro tamaño.",
    ref: "art. 17",
    plazo: "alto_riesgo",
  },
  conformidad: {
    titulo: "Pasad la evaluación de conformidad y poned el marcado CE",
    como: "Antes de venderlo o ponerlo en marcha, con la declaración UE de conformidad.",
    ref: "arts. 43, 47 y 48",
    plazo: "alto_riesgo",
  },
  registro_ue: {
    titulo: "Registrad el sistema",
    como: "En la base de datos europea; si es de infraestructuras críticas, en el registro nacional.",
    ref: "art. 49",
    plazo: "alto_riesgo",
  },
  vigilancia: {
    titulo: "Seguid su funcionamiento después de venderlo",
    como: "Con un plan de vigilancia, y avisando a la autoridad de los incidentes graves.",
    ref: "arts. 72 y 73",
    plazo: "alto_riesgo",
  },

  /* Alto riesgo: otros papeles */
  importar: {
    titulo: "Comprobad los papeles antes de importarlo",
    como: "Evaluación de conformidad, documentación, marcado CE e instrucciones. Poned vuestros datos de contacto y guardad la documentación diez años.",
    ref: "art. 23",
    plazo: "alto_riesgo",
  },
  distribuir: {
    titulo: "Comprobad el marcado CE antes de revenderlo",
    como: "También la declaración UE y las instrucciones. Si algo no cuadra, no lo vendáis hasta que se corrija.",
    ref: "art. 24",
    plazo: "alto_riesgo",
  },
  representar: {
    titulo: "Cumplid las tareas del mandato",
    como: "Comprobar y guardar la documentación diez años, y atender a las autoridades. Si el fabricante incumple, dejad el mandato y avisad.",
    ref: "art. 22",
    plazo: "alto_riesgo",
  },
  norma_sectorial: {
    titulo: "Seguid la norma de vuestro sector",
    como: "En máquinas y transporte, las exigencias sobre IA llegarán por la norma propia del producto, no por el resto de este Reglamento.",
    ref: "art. 2.2",
    plazo: "alto_riesgo",
  },
  documentar_exclusion: {
    titulo: "Escribid por qué no es de alto riesgo y registradlo",
    como: "Hay que hacerlo antes de venderlo o ponerlo en marcha, y enseñarlo si la autoridad lo pide.",
    ref: "arts. 6.4 y 49.2",
    plazo: "alto_riesgo",
  },

  /* Consejos */
  cambiar_herramienta: {
    titulo: "Valorad pasar a una herramienta hecha para esto",
    como: "Las obligaciones de fabricante serían de quien la vende, y a vosotros os quedarían solo las de vuestro papel.",
    ref: "art. 25.1",
    plazo: "consejo",
  },
  pedir_evaluacion: {
    titulo: "Pedid al proveedor su evaluación por escrito",
    como: "Es quien tiene que justificar que la herramienta no es de alto riesgo.",
    ref: "art. 6.4",
    plazo: "consejo",
  },
  comprobar_chatbot: {
    titulo: "Comprobad que el chatbot avisa de que es una IA",
    como: "La obligación es de quien lo fabrica, pero quien queda mal ante el cliente sois vosotros.",
    ref: "art. 50.1",
    plazo: "consejo",
  },
};

export interface Tarea extends Omit<Obligacion, "plazo"> {
  id: string;
  plazo: Plazo;
  /** Fecha en palabras: «Ya», o el día en que empieza a exigirse. */
  desde: string;
  /** Nombres de los usos que la provocan. */
  usos: string[];
}

export interface Plan {
  ahora: Tarea[];
  despues: Tarea[];
  consejos: Tarea[];
  pendientes: (Pendiente & { usoNombre?: string })[];
}

const DESDE: Record<Plazo, string> = {
  ya: "Ya",
  modelo_duda: `Ya, o el ${PLAZO_MODELOS_ANTERIORES} si lo publicasteis antes de agosto de 2025`,
  modelo: PLAZO_MODELOS_ANTERIORES,
  anexoIII: APLICACION_ALTO_RIESGO.anexoIII,
  anexoI: APLICACION_ALTO_RIESGO.anexoI,
  consejo: "Cuando podáis",
};

/** Por fecha. */
const ORDEN: Plazo[] = ["ya", "modelo_duda", "modelo", "anexoIII", "anexoI", "consejo"];

function plazoDe(obligacion: Obligacion, resultado: Resultado): Plazo {
  const cita = (inicio: string) => resultado.razones.some((r) => r.ref.startsWith(inicio));
  if (obligacion.plazo === "modelo") {
    if (cita(REF_MODELO_ANTERIOR)) return "modelo";
    const fecha = clavePaso(Q_FECHA_MODELO, resultado.uso);
    return resultado.pendientes.some((p) => p.clave === fecha) ? "modelo_duda" : "ya";
  }
  if (obligacion.plazo !== "alto_riesgo") return obligacion.plazo;
  return cita("Anexo III") ? "anexoIII" : "anexoI";
}

export function buildPlan({ resultados, pendientes }: Evaluacion): Plan {
  const tareas = new Map<string, Tarea>();
  for (const resultado of resultados) {
    for (const id of resultado.obligaciones) {
      const obligacion = OBLIGACIONES[id];
      if (!obligacion) throw new Error(`Obligación sin definir: ${id}`);
      const plazo = plazoDe(obligacion, resultado);
      // La misma obligación con dos fechas son dos tareas: cada uso tiene la suya.
      const clave = `${id}/${plazo}`;
      const previa = tareas.get(clave);
      if (previa) previa.usos.push(resultado.nombre);
      else tareas.set(clave, { ...obligacion, id, plazo, desde: DESDE[plazo], usos: [resultado.nombre] });
    }
  }

  const catalogo = Object.keys(OBLIGACIONES);
  const ordenadas = [...tareas.values()].sort(
    (a, b) => ORDEN.indexOf(a.plazo) - ORDEN.indexOf(b.plazo) || catalogo.indexOf(a.id) - catalogo.indexOf(b.id),
  );
  const esDeAhora = (t: Tarea) => t.plazo === "ya" || t.plazo === "modelo_duda";
  return {
    ahora: ordenadas.filter(esDeAhora),
    despues: ordenadas.filter((t) => !esDeAhora(t) && t.plazo !== "consejo"),
    consejos: ordenadas.filter((t) => t.plazo === "consejo"),
    pendientes: [...resultados.flatMap((r) => r.pendientes.map((p) => ({ ...p, usoNombre: r.nombre }))), ...pendientes],
  };
}

/** Tareas de alto riesgo que tocan por usar el sistema; las demás, por crearlo o venderlo. */
export function esPorUsarla(tarea: Tarea): boolean {
  return /^art\. (26|27|49\.3|86)\b/.test(tarea.ref);
}

export interface OtraNorma {
  tema: string;
  texto: string;
}

/** Otras leyes que suelen entrar en juego. Solo se avisa: esta herramienta no las evalúa. */
export function otrasNormas({ resultados }: Evaluacion): OtraNorma[] {
  const usos = new Set(resultados.filter((r) => r.etiqueta !== "fuera_de_ambito").map((r) => r.uso));
  if (usos.size === 0) return [];
  const hay = (...ids: string[]) => ids.some((id) => usos.has(id));
  const normas: OtraNorma[] = [
    {
      tema: "Protección de datos (RGPD)",
      texto:
        "Si la IA maneja datos de personas: clientes, empleados, candidatos. También lo que se escribe en un chat.",
    },
  ];
  if (hay("seleccion", "plantilla", "biometria")) {
    normas.push({
      tema: "Derecho laboral",
      texto:
        "La representación de la plantilla tiene derecho a saber cómo funcionan los algoritmos que afectan al trabajo.",
    });
  }
  if (hay("chatbot", "credito")) {
    normas.push({ tema: "Consumo", texto: "Lo que un chatbot prometa a un cliente puede comprometeros." });
  }
  if (hay("textos", "imagenes", "informar", "modelo")) {
    normas.push({ tema: "Derechos de autor e imagen", texto: "Al usar obras, voces o caras de otras personas." });
  }
  return normas;
}
