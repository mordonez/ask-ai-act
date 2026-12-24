import { buildPlan, type Plan } from "./actionPlan";
import { type Evaluacion, REF_CAMBIO } from "./classify";
import type { Etiqueta, Papel, Resultado } from "./types";

/**
 * Los papeles que hay que hacer, ya escritos: del plan salen la guía
 * para el equipo, los avisos o la carta al proveedor. Son textos fijos
 * que las reglas eligen y combinan; no los redacta ningún modelo.
 *
 * Lo que solo sabe la empresa va entre corchetes. No se pide en
 * pantalla para no recoger datos.
 */

export type Bloque =
  | { tipo: "p"; texto: string }
  | { tipo: "h"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "tabla"; cabecera: string[]; filas: string[][] };

export interface Documento {
  id: string;
  titulo: string;
  /** Cuándo o para qué se usa, en una frase. */
  para: string;
  /** Artículo que cubre; sin él, el Reglamento no exige este papel. */
  ref?: string;
  bloques: Bloque[];
}

const p = (texto: string): Bloque => ({ tipo: "p", texto });
const h = (texto: string): Bloque => ({ tipo: "h", texto });
const lista = (...items: string[]): Bloque => ({ tipo: "lista", items });
const tabla = (cabecera: string[], filas: string[][]): Bloque => ({ tipo: "tabla", cabecera, filas });

/** Reglas propias de cada uso para la guía del equipo. */
const REGLA_POR_USO: Record<string, string> = {
  textos:
    "Textos, traducciones y código: leedlos enteros antes de enviarlos. Comprobad cifras, nombres, citas y enlaces.",
  chatbot: "Chatbot: quien nos escriba tiene que saber que habla con una IA.",
  imagenes:
    "Imágenes, vídeo y voz: si alguien podría creer que son auténticos, decid que están hechos con IA. Nunca uséis la cara o la voz de alguien sin su permiso.",
  informar:
    "Noticias e información pública: no se publica nada sin que una persona revise el fondo y responda de ello. Si no, hay que decir que lo ha escrito una IA.",
  analisis:
    "Previsiones y automatizaciones: son una ayuda. Si el resultado sorprende, comprobad los datos antes de actuar.",
  seleccion:
    "Selección de personal: la IA no descarta a nadie por su cuenta. Una persona revisa y puede cambiar cada decisión.",
  plantilla:
    "Decisiones sobre la plantilla: la IA no decide ascensos, despidos ni sanciones. Una persona revisa y puede cambiar cada decisión.",
  credito: "Créditos y seguros: una persona revisa los casos dudosos y puede cambiar el resultado.",
  educacion:
    "Estudiantes: una persona revisa las notas, las admisiones y los avisos de trampas antes de que tengan efecto.",
  biometria:
    "Caras, voces y emociones: solo para lo autorizado y avisando antes a las personas. Nunca para deducir emociones de empleados o estudiantes, salvo por motivos médicos o de seguridad.",
  ayudas: "Ayudas y emergencias: una persona revisa y puede cambiar cada decisión.",
  infraestructura:
    "Infraestructuras: ante un aviso o un comportamiento raro, manda el procedimiento de seguridad, no la IA.",
  autoridad:
    "Policía, fronteras, justicia y elecciones: lo que dice la IA es un indicio, nunca una prueba ni una decisión.",
  producto: "Productos con IA: cualquier fallo que pueda dañar a alguien se comunica el mismo día.",
};

const CON_FILAS_VACIAS = (columnas: number) => Array.from({ length: 4 }, () => Array<string>(columnas).fill(""));

function guia(usos: Resultado[]): Documento {
  const propios = usos.filter((r) => r.papeles.includes("responsable"));
  const ofrecidos = usos.filter((r) => r.papeles.includes("proveedor"));
  const reglas = propios.flatMap((r) => REGLA_POR_USO[r.uso] ?? []);
  return {
    id: "guia",
    titulo: "Guía de uso de la IA para el equipo",
    para: "Una página para repartir a quien use IA. Borrad o cambiad lo que no hagáis de verdad.",
    ref: "art. 4",
    bloques: [
      h("Cómo usamos la inteligencia artificial en [nombre de la empresa]"),
      p("Fecha: [fecha]. Para cualquier duda: [persona y contacto]."),
      ...(propios.length ? [h("Para qué la usamos"), lista(...propios.map((r) => r.nombre))] : []),
      ...(ofrecidos.length ? [h("Qué IA creamos u ofrecemos"), lista(...ofrecidos.map((r) => r.nombre))] : []),
      p("Herramientas autorizadas: [lista de herramientas]. Para usar otra, preguntad antes."),
      h("Siempre"),
      lista(
        "La IA se equivoca y a veces inventa con mucha seguridad. Revisad lo que dice antes de usarlo.",
        "No metáis datos de clientes, de compañeros ni información confidencial, salvo en las herramientas autorizadas para ello.",
        "Revisad el resultado como si lo hubierais escrito vosotros. «Lo dijo la IA» no es una explicación.",
        "Puede tratar peor a unas personas que a otras. Si lo notáis, parad y avisad.",
        "Si algo sale mal, contadlo cuanto antes a la persona de contacto.",
      ),
      ...(reglas.length ? [h("En nuestro caso"), lista(...reglas)] : []),
      h("Nunca"),
      lista(
        "Engañar o manipular a alguien para que tome una decisión que le perjudique.",
        "Aprovecharse de la edad, la discapacidad o la mala situación de una persona.",
        "Crear imágenes, vídeos o audios íntimos de nadie sin su permiso, ni material sexual con menores.",
      ),
    ],
  };
}

function formacion(): Documento {
  return {
    id: "formacion",
    titulo: "Sesión de formación y registro de asistencia",
    para: "Un guion de 45 minutos y la hoja para apuntar quién vino. No hace falta certificado.",
    ref: "art. 4",
    bloques: [
      h("Guion de la sesión"),
      lista(
        "10 minutos. Qué hace la IA y por qué se equivoca: enseñad un error real de vuestras herramientas.",
        "10 minutos. Repaso de la guía de uso: qué está autorizado y qué datos no se meten.",
        "15 minutos. Práctica: cada persona revisa un resultado de la IA y busca qué falla.",
        "10 minutos. Dudas, y a quién avisar si algo va mal.",
      ),
      p(
        "Adaptadla a lo que ya sabe cada persona y a lo que hace con la IA. Incluid a autónomos y subcontratas que la manejen por vosotros. Repetidla cuando cambien las herramientas o entre gente nueva.",
      ),
      h("Registro"),
      tabla(["Fecha", "Persona", "Puesto", "Herramientas que usa", "Quién dio la sesión"], CON_FILAS_VACIAS(5)),
    ],
  };
}

const PAPEL: Record<Papel, string> = {
  proveedor: "La creamos u ofrecemos",
  responsable: "La usamos",
  importador: "La importamos",
  distribuidor: "La revendemos",
  representante: "Representamos al fabricante",
};

function inventario(usos: Resultado[], nombres: Record<Etiqueta, string>, revision: string): Documento {
  return {
    id: "inventario",
    titulo: "Inventario de usos de IA",
    para: "El Reglamento no os obliga a llevarlo, pero os ahorra trabajo si un cliente o un abogado pregunta qué IA usáis.",
    bloques: [
      h("Inventario de usos de IA de [nombre de la empresa]"),
      p(
        `Fecha: [fecha]. Clasificación orientativa según las reglas de aiact.miguelordonez.com, revisadas el ${revision}.`,
      ),
      tabla(
        ["Uso", "Herramienta", "Papel", "Clasificación", "Artículos", "Responsable"],
        usos.map((r) => [
          r.nombre,
          "[herramienta]",
          r.papeles.map((x) => PAPEL[x]).join(" y ") || "Por aclarar",
          nombres[r.etiqueta],
          [
            ...new Set([...r.razones.map((z) => z.ref), ...(r.obligaciones.includes("formacion") ? ["art. 4"] : [])]),
          ].join("; "),
          "[persona]",
        ]),
      ),
    ],
  };
}

/** Art. 50.5. */
const ACCESIBLE = "Tiene que ser accesible también para personas con discapacidad.";

/** Avisos al público y a la plantilla: cada uno sale con su obligación. */
const AVISOS: { cuando: string[]; documento: Documento }[] = [
  {
    cuando: ["avisar_ia", "comprobar_chatbot"],
    documento: {
      id: "aviso_chatbot",
      titulo: "Aviso del chatbot",
      para: `Para el primer mensaje de la conversación. Por teléfono, al descolgar. ${ACCESIBLE}`,
      ref: "art. 50.1",
      bloques: [
        h("Por escrito"),
        p(
          "Hola. Soy un asistente de inteligencia artificial, no una persona, y puedo equivocarme. [Solo si existe: si prefieres hablar con una persona, cómo hacerlo].",
        ),
        h("Por voz"),
        p(
          "Hola. Le atiende un asistente de inteligencia artificial. [Solo si existe: si prefiere hablar con una persona, cómo hacerlo].",
        ),
      ],
    },
  },
  {
    cuando: ["avisar_ultrafalsificacion"],
    documento: {
      id: "aviso_imagenes",
      titulo: "Avisos para imágenes, vídeo y voz",
      para: `Junto al contenido y a la vista desde el primer momento, no en el aviso legal de la web. Si solo es audio, decidlo al empezar. ${ACCESIBLE}`,
      ref: "art. 50.4",
      bloques: [
        lista(
          "Imagen creada con inteligencia artificial.",
          "Imagen real modificada con inteligencia artificial.",
          "Vídeo creado con inteligencia artificial.",
          "Vídeo real modificado con inteligencia artificial.",
          "Voz creada con inteligencia artificial.",
          "Voz real modificada con inteligencia artificial.",
        ),
      ],
    },
  },
  {
    cuando: ["avisar_texto"],
    documento: {
      id: "aviso_texto",
      titulo: "Aviso para textos publicados",
      para: "Uno de los dos: el aviso para el lector, o la nota interna que demuestra que una persona lo revisó y responde de él.",
      ref: "art. 50.4",
      bloques: [
        h("Aviso para el lector"),
        p("Texto escrito con inteligencia artificial."),
        h("Nota interna, solo si la revisión se ha hecho de verdad"),
        p(
          "[Título del texto]. Fondo revisado por [nombre] el [fecha]. Responsable de lo publicado: [nombre o empresa].",
        ),
      ],
    },
  },
  {
    cuando: ["avisar_biometria"],
    documento: {
      id: "aviso_biometria",
      titulo: "Cartel sobre reconocimiento de rasgos o emociones",
      para: `Donde se vea antes de entrar en la zona o de empezar a usar el sistema. ${ACCESIBLE}`,
      ref: "art. 50.3",
      bloques: [
        h("Aquí usamos inteligencia artificial que analiza [caras, voces o gestos]"),
        p("Detecta [qué detecta] y lo usamos para [para qué]. Responsable: [empresa y contacto]."),
        p("Cómo tratamos tus datos y qué derechos tienes: [enlace o lugar]."),
      ],
    },
  },
  {
    cuando: ["avisar_plantilla"],
    documento: {
      id: "aviso_plantilla",
      titulo: "Comunicado a la plantilla",
      para: "Solo si se usa en el trabajo: a las personas afectadas y a sus representantes, antes de empezar a usarla.",
      ref: "art. 26.7",
      bloques: [
        p("A la plantilla y a sus representantes:"),
        p(
          "A partir del [fecha] usaremos [herramienta], un sistema de inteligencia artificial de alto riesgo según el Reglamento europeo de IA, para [para qué].",
        ),
        p(
          "Afecta a [puestos o equipos]. Tiene en cuenta [qué datos]. [Nombre y cargo] supervisa lo que hace y puede corregirlo o pararlo.",
        ),
        p("Dudas y objeciones: [contacto]."),
      ],
    },
  },
  {
    cuando: ["avisar_afectados"],
    documento: {
      id: "aviso_afectados",
      titulo: "Aviso a las personas sobre las que ayuda a decidir",
      para: "En la oferta de empleo, el formulario o la solicitud, antes de que la IA intervenga. En policía y justicia penal hay reglas propias: consultad antes al servicio jurídico.",
      ref: "art. 26.11",
      bloques: [
        p(
          "En este proceso usamos un sistema de inteligencia artificial de alto riesgo, según el Reglamento europeo de IA, para [qué hace]. Tiene en cuenta [qué datos].",
        ),
        p(
          "Quien supervisa el resultado es [cargo]. Si la decisión tiene efectos legales o te afecta mucho, y crees que te perjudica, puedes pedir que te expliquemos qué papel tuvo la IA y qué pesó más: [contacto].",
        ),
      ],
    },
  },
];

const DUDA_DE_RIESGO = /\/(detalle_\w+|perfilado|influye|tarea_menor|producto|seguridad|terceros)$/;

/** Lo que hay que preguntar a quien vende la herramienta. Sin nada que preguntar, no hay carta. */
function cartaProveedor(usos: Resultado[]): Documento | undefined {
  const ajenos = usos.filter((r) => r.deOtraEmpresa);
  const tiene = (r: Resultado, id: string) => r.obligaciones.includes(id);
  // A los productos de la sección B del Anexo I casi nada de esto se les aplica (art. 2.2).
  const delicados = ajenos.filter(
    (r) =>
      !tiene(r, "norma_sectorial") &&
      (r.etiqueta === "alto_riesgo" ||
        tiene(r, "pedir_evaluacion") ||
        r.pendientes.some((x) => DUDA_DE_RIESGO.test(x.clave))),
  );
  const chatbots = ajenos.filter((r) => tiene(r, "comprobar_chatbot"));
  const preguntados = [...new Set([...chatbots, ...delicados])];
  if (preguntados.length === 0) return undefined;

  const preguntas = [
    ...(delicados.length
      ? [
          "¿Para qué usos está pensada la herramienta? ¿Incluye el nuestro?",
          "¿La consideráis de alto riesgo según el Reglamento europeo de IA? Si trata un asunto del Anexo III y creéis que no lo es, ¿podéis enviarnos vuestra evaluación (art. 6.4)?",
          "¿Podéis enviarnos las instrucciones de uso, con sus límites y su nivel de acierto (art. 13)?",
          "¿Analiza datos de personas para valorarlas o prever qué harán?",
          "¿Qué registros guarda, dónde y durante cuánto tiempo (arts. 12 y 26.6)?",
        ]
      : []),
    ...(delicados.some((r) => r.razones.some((z) => z.ref === REF_CAMBIO))
      ? [
          "Queremos usarla para algo distinto de lo previsto. ¿Lo permitís? ¿Nos daríais la documentación técnica y los fallos conocidos (art. 25.2)?",
        ]
      : []),
    ...(delicados.some((r) => tiene(r, "registro_publico"))
      ? [
          "¿Está registrada en la base de datos europea (art. 49)? Como organismo público, si no lo está no podemos usarla.",
        ]
      : []),
    ...(chatbots.length
      ? ["¿El chatbot avisa a quien le escribe de que es una IA (art. 50.1)? ¿Cómo se activa o se cambia ese aviso?"]
      : []),
    "¿Usáis los datos que metemos para entrenar vuestros modelos? ¿Cómo se desactiva?",
    "¿A quién avisamos si falla o vemos un riesgo?",
  ];
  return {
    id: "carta_proveedor",
    titulo: "Correo para quien os vende la herramienta",
    para: "Uno por herramienta: dejad solo las preguntas que le tocan. Guardad la respuesta.",
    bloques: [
      p("Asunto: Información sobre [herramienta] y el Reglamento europeo de IA"),
      p("Hola:"),
      p(
        `Usamos [herramienta] para: ${preguntados.map((r) => r.nombre).join("; ")}. Para comprobar que se cumple el Reglamento (UE) 2024/1689, os pedimos que nos contestéis por escrito:`,
      ),
      lista(...preguntas),
      p("Gracias,"),
      p("[nombre, cargo y empresa]"),
    ],
  };
}

function preguntasInternas(plan: Plan): Documento | undefined {
  if (plan.pendientes.length === 0) return undefined;
  return {
    id: "por_aclarar",
    titulo: "Lista de lo que falta por saber",
    para: "Para repartirla dentro de la empresa. Con las respuestas, volved y cambiad lo que haga falta.",
    bloques: [
      tabla(
        ["Uso", "Qué falta", "Quién puede saberlo", "Respuesta"],
        plan.pendientes.map((x) => [x.usoNombre ?? "Toda la empresa", x.texto, x.consultar, ""]),
      ),
    ],
  };
}

/** Art. 6.4: la justificación que tiene que escribir quien ofrece un sistema del Anexo III que no es de alto riesgo. */
function justificacion(usos: Resultado[]): Documento | undefined {
  const exentos = usos.filter((r) => r.obligaciones.includes("documentar_exclusion"));
  if (exentos.length === 0) return undefined;
  return {
    id: "justificacion",
    titulo: "Por qué no es de alto riesgo",
    para: "Se escribe antes de venderla o ponerla en marcha. Después hay que registrarla y enseñar este papel si la autoridad lo pide.",
    ref: "art. 6.4",
    bloques: exentos.flatMap((r) => [
      h(r.nombre),
      p("Sistema y versión: [nombre y versión]. Fecha: [fecha]. Lo firma: [nombre y cargo]."),
      p("Qué hace y para qué está pensado: [descripción]."),
      p("Lo que se ha tenido en cuenta para concluir que no es de alto riesgo:"),
      lista(...r.razones.filter((z) => /^(Anexo III|art\. 6\.3)/.test(z.ref)).map((z) => `${z.texto} (${z.ref}).`)),
      p("No analiza datos de personas concretas para valorarlas o prever qué harán, porque: [motivo]."),
      p("No influye de forma sustancial en la decisión, porque: [motivo y pruebas]."),
      p("Volveremos a revisarlo si cambia lo que hace o para qué se usa."),
    ]),
  };
}

const NO_CUENTAN: Etiqueta[] = ["uso_prohibido", "fuera_de_ambito"];

export function documentos(
  evaluacion: Evaluacion,
  contexto: { nombres: Record<Etiqueta, string>; revision: string },
): Documento[] {
  const plan = buildPlan(evaluacion);
  const tareas = new Set([...plan.ahora, ...plan.despues, ...plan.consejos].map((t) => t.id));
  const usos = evaluacion.resultados.filter((r) => !NO_CUENTAN.includes(r.etiqueta));
  const conPersonal = usos.filter((r) => r.obligaciones.includes("formacion"));

  const lista = [
    ...(conPersonal.length ? [guia(conPersonal), formacion()] : []),
    ...AVISOS.filter((a) => a.cuando.some((id) => tareas.has(id))).map((a) => a.documento),
    cartaProveedor(usos),
    justificacion(usos),
    preguntasInternas(plan),
    ...(usos.length ? [inventario(usos, contexto.nombres, contexto.revision)] : []),
  ].filter((d) => d !== undefined);

  // Con algo prohibido, ningún papel puede leerse como permiso para seguir haciéndolo.
  const prohibidos = evaluacion.resultados.filter((r) => r.etiqueta === "uso_prohibido");
  if (prohibidos.length === 0) return lista;
  const alto = p(
    `Atención: este documento no sirve para lo que hay que dejar de hacer: ${prohibidos.map((r) => `«${r.nombre}»`).join(", ")}.`,
  );
  return lista.map((d) => ({ ...d, bloques: [alto, ...d.bloques] }));
}

/** Qué tarea del plan resuelve cada documento, para enlazarlos. */
export const DOCUMENTO_DE_TAREA: Record<string, string> = {
  formacion: "guia",
  pedir_evaluacion: "carta_proveedor",
  usar_bien: "carta_proveedor",
  documentar_exclusion: "justificacion",
  ...Object.fromEntries(AVISOS.flatMap((a) => a.cuando.map((id) => [id, a.documento.id]))),
};
