import type { Opcion, Pregunta } from "./types";

/**
 * Qué se pregunta y por qué, en lenguaje llano y con su cita legal.
 * Qué hacer con las respuestas lo decide solo `classify.ts`.
 *
 * Las citas están contrastadas con `sources/reglamento_consolidado_es.txt`
 * (texto consolidado a 27 de julio de 2026).
 */

const SI_NO = (si?: string, no?: string): Opcion[] => [
  { id: "si", texto: "Sí", ejemplo: si },
  { id: "no", texto: "No", ejemplo: no },
];

/** Usos corrientes: por sí solos no son de alto riesgo. */
export const USOS_HABITUALES: Opcion[] = [
  {
    id: "textos",
    texto: "Escribir, resumir, traducir o programar",
    ejemplo: "ChatGPT, Copilot, Gemini, Claude o parecidos",
  },
  { id: "chatbot", texto: "Atender a la gente con un chatbot o una voz automática" },
  { id: "imagenes", texto: "Crear o modificar imágenes, vídeo o voz" },
  {
    id: "informar",
    texto: "Publicar noticias o información de interés público escrita con IA",
    ejemplo: "Actualidad, salud, política o avisos de una administración. La publicidad no cuenta",
  },
  {
    id: "analisis",
    texto: "Analizar datos, hacer previsiones o automatizar tareas",
    ejemplo: "Prever ventas, clasificar facturas, detectar averías",
  },
  {
    id: "modelo",
    texto: "Entrenar y publicar nuestro propio modelo de IA",
    ejemplo: "No cuenta usar el de otra empresa",
  },
  { id: "otro", texto: "Otra cosa, o no sé si lo nuestro es IA" },
];

/** Usos que el Reglamento mira con lupa: anexos I y III, y la exclusión militar. */
export const USOS_SENSIBLES: Opcion[] = [
  {
    id: "seleccion",
    texto: "Seleccionar personal",
    ejemplo: "Filtrar currículos, puntuar candidaturas",
    ref: "Anexo III, punto 4",
  },
  {
    id: "plantilla",
    texto: "Dirigir o evaluar a la plantilla",
    ejemplo: "Ascensos, despidos, reparto de tareas, rendimiento",
    ref: "Anexo III, punto 4",
  },
  {
    id: "credito",
    texto: "Valorar si una persona puede pagar, o darle créditos o seguros",
    ejemplo: "También a inquilinos o a clientes que compran a plazos",
    ref: "Anexo III, punto 5",
  },
  { id: "educacion", texto: "Admitir, evaluar o vigilar a estudiantes", ref: "Anexo III, punto 3" },
  {
    id: "biometria",
    texto: "Reconocer caras, voces, rasgos o emociones",
    ejemplo: "También fichar con la cara o la huella",
    ref: "Anexo III, punto 1",
  },
  { id: "ayudas", texto: "Conceder ayudas o servicios públicos, o atender emergencias", ref: "Anexo III, punto 5" },
  {
    id: "infraestructura",
    texto: "Controlar la seguridad del agua, la luz, el gas, la calefacción, el tráfico o las redes digitales",
    ref: "Anexo III, punto 2",
  },
  { id: "autoridad", texto: "Policía, fronteras, justicia o elecciones", ref: "Anexo III, puntos 6 a 8" },
  {
    id: "producto",
    texto: "Un producto regulado que lleva IA, o un programa que lo es por sí mismo",
    ejemplo: "Un juguete, una máquina, un vehículo, una app de diagnóstico",
    ref: "Anexo I",
  },
  { id: "defensa", texto: "Defensa o seguridad nacional", ref: "art. 2.3" },
];

export const Q_USOS: Pregunta = {
  id: "usos",
  tipo: "varias",
  texto: "¿Para qué usáis la IA?",
  ayuda: "Marca todo lo que hagáis, aunque sea poco o lo haga una sola persona.",
  opciones: USOS_HABITUALES,
  porque: "El Reglamento no clasifica empresas ni programas: mira para qué se usa cada IA.",
  ref: "art. 3.1",
  consultar: "Quien lleve la informática, y cada equipo: mucha gente usa IA sin decirlo.",
  aclarar: "Averiguad si alguien usa la IA para algo más",
};

export const Q_USOS_SENSIBLES: Pregunta = {
  id: "usos_sensibles",
  tipo: "varias",
  texto: "¿Interviene la IA en algo de esto?",
  ayuda: "Cuenta aunque solo ayude y la última palabra la tenga una persona.",
  opciones: USOS_SENSIBLES,
  porque: "Son los terrenos donde un error de la IA puede hacer más daño. Aquí se decide si algo es de alto riesgo.",
  ref: "art. 6",
  consultar: "Recursos humanos, operaciones y quien contrate los programas.",
  aclarar: "Averiguad si la IA interviene en algún otro asunto delicado",
};

export const Q_PAPEL: Pregunta = {
  id: "papel",
  tipo: "una",
  texto: "¿De dónde sale esta IA?",
  opciones: [
    {
      id: "ajena",
      texto: "Usamos la herramienta de otra empresa",
      ejemplo: "La contratamos o la usamos gratis",
      ref: "art. 3.4",
    },
    {
      id: "propia",
      texto: "La hemos creado o encargado, y la usamos",
      ejemplo: "También si por dentro usa el modelo de otra empresa",
      ref: "art. 3.3",
    },
    {
      id: "venta",
      texto: "La ofrecemos a otros con nuestra marca",
      ejemplo: "También si va dentro de un producto vuestro",
      ref: "art. 3.3",
    },
    {
      id: "ambas",
      texto: "La ofrecemos a otros y además usamos una, nuestra o de otra empresa",
      ref: "art. 3",
    },
    {
      id: "intermediario",
      texto: "La importamos, la revendemos o representamos a quien la hace",
      ref: "arts. 22 a 24",
    },
    {
      id: "desarrollo",
      texto: "Todavía la desarrollamos, o se creó solo para investigación científica",
      ejemplo: "Usar ChatGPT para investigar no cuenta, ni probarla con gente real",
      ref: "arts. 2.6 y 2.8",
    },
  ],
  porque: "Quien crea una IA tiene más obligaciones que quien la usa.",
  ref: "art. 3",
  consultar: "Quien la contrató o la desarrolló. El contrato suele decirlo.",
};

export const Q_INTERMEDIARIO: Pregunta = {
  id: "intermediario",
  tipo: "varias",
  texto: "¿Qué hacéis exactamente?",
  opciones: [
    { id: "importador", texto: "La traemos de fuera de la UE con la marca de su fabricante", ref: "art. 23" },
    { id: "distribuidor", texto: "La revendemos, sin haberla traído nosotros de fuera de la UE", ref: "art. 24" },
    { id: "representante", texto: "Representamos por escrito a un fabricante de fuera de la UE", ref: "art. 22" },
    { id: "responsable", texto: "Además, la usamos nosotros", ref: "art. 3.4" },
  ],
  porque: "Importar, distribuir y representar tienen obligaciones distintas.",
  ref: "arts. 22 a 24",
  consultar: "Quien firmó el acuerdo con el fabricante.",
};

/* ---------- Detalle de los usos sensibles: puntos del Anexo III ---------- */

const detalle = (id: string, texto: string, ref: string, consultar: string, opciones: Opcion[]): Pregunta => ({
  id: `detalle_${id}`,
  tipo: "varias",
  texto,
  opciones,
  porque: "Solo son de alto riesgo los casos concretos que enumera el Anexo III.",
  ref,
  consultar,
});

/**
 * Las opciones sin `ref` de Anexo III no llevan a alto riesgo: están
 * para que quien esté en ese caso lo reconozca y no marque otro.
 */
export const DETALLES: Record<string, Pregunta> = {
  seleccion: detalle(
    "seleccion",
    "¿Qué hace la IA al seleccionar personal?",
    "Anexo III, punto 4",
    "Recursos humanos o el proveedor del programa.",
    [
      { id: "filtra", texto: "Filtra, ordena o puntúa currículos o candidatos", ref: "Anexo III, punto 4.a" },
      { id: "anuncios", texto: "Decide o ayuda a decidir a quién se le enseña la oferta", ref: "Anexo III, punto 4.a" },
      { id: "redacta", texto: "Solo ayuda a redactar la oferta o a organizar la agenda" },
    ],
  ),
  plantilla: detalle(
    "plantilla",
    "¿En qué interviene la IA?",
    "Anexo III, punto 4",
    "Recursos humanos o el proveedor del programa.",
    [
      {
        id: "condiciones",
        texto: "Ascensos, despidos, sueldos, turnos u otras condiciones",
        ref: "Anexo III, punto 4.b",
      },
      { id: "tareas", texto: "Reparte tareas según cómo es o cómo trabaja cada persona", ref: "Anexo III, punto 4.b" },
      { id: "rendimiento", texto: "Vigila o evalúa el rendimiento o el comportamiento", ref: "Anexo III, punto 4.b" },
      { id: "gestion", texto: "Solo apunta los turnos o las vacaciones que decide una persona" },
    ],
  ),
  credito: detalle(
    "credito",
    "¿Qué hace la IA?",
    "Anexo III, punto 5",
    "Riesgos, el actuario o el proveedor del programa.",
    [
      {
        id: "solvencia",
        texto: "Valora si una persona puede pagar, o le pone nota de crédito",
        ref: "Anexo III, punto 5.b",
      },
      {
        id: "seguros",
        texto: "Calcula el riesgo o el precio de seguros de vida o de salud",
        ref: "Anexo III, punto 5.c",
      },
      { id: "fraude", texto: "Solo detecta fraudes" },
      { id: "otros_seguros", texto: "Trabaja con otros seguros (coche, hogar…) o solo con empresas" },
    ],
  ),
  educacion: detalle(
    "educacion",
    "¿Qué hace la IA con los estudiantes?",
    "Anexo III, punto 3",
    "La dirección de estudios o el proveedor del programa.",
    [
      { id: "admision", texto: "Decide o ayuda a decidir quién entra o a qué centro va", ref: "Anexo III, punto 3.a" },
      {
        id: "evalua",
        texto: "Corrige, puntúa u orienta el aprendizaje según los resultados",
        ref: "Anexo III, punto 3.b",
      },
      { id: "nivel", texto: "Decide o ayuda a decidir qué nivel le toca a cada persona", ref: "Anexo III, punto 3.c" },
      { id: "examenes", texto: "Vigila exámenes para detectar trampas", ref: "Anexo III, punto 3.d" },
    ],
  ),
  biometria: detalle(
    "biometria",
    "¿Qué reconoce la IA?",
    "Anexo III, punto 1",
    "El proveedor del sistema o quien lleve la protección de datos.",
    [
      {
        id: "identifica",
        texto: "Quién es cada persona entre muchas, sin que haga nada",
        ejemplo: "Una cámara que reconoce a quien pasa",
        ref: "Anexo III, punto 1.a",
      },
      {
        id: "sensibles",
        texto: "Rasgos delicados: origen, salud, creencias, orientación…",
        ref: "Anexo III, punto 1.b",
      },
      {
        id: "emociones",
        texto: "Emociones o intenciones, por la cara, la voz o el cuerpo",
        ref: "Anexo III, punto 1.c",
      },
      { id: "protegidos", texto: "La edad o el sexo", ref: "Anexo III, punto 1.b" },
      {
        id: "rasgos",
        texto: "Otros rasgos, para agrupar a la gente",
        ejemplo: "El color del pelo o de los ojos",
        ref: "art. 50.3",
      },
      {
        id: "verifica",
        texto: "Solo confirma que alguien es quien dice ser",
        ejemplo: "Desbloquear el móvil, fichar poniendo la cara ante el lector",
      },
    ],
  ),
  ayudas: detalle(
    "ayudas",
    "¿Qué hace la IA?",
    "Anexo III, punto 5",
    "El servicio que la usa o el proveedor del programa.",
    [
      {
        id: "prestaciones",
        texto: "Decide o ayuda a decidir quién recibe, pierde o devuelve ayudas o servicios públicos",
        ref: "Anexo III, punto 5.a",
      },
      {
        id: "emergencias",
        texto: "Ordena llamadas de emergencia o envía ambulancias, bomberos o policía",
        ref: "Anexo III, punto 5.d",
      },
      {
        id: "triaje",
        texto: "Decide o ayuda a decidir a quién se atiende antes en urgencias",
        ref: "Anexo III, punto 5.d",
      },
    ],
  ),
  infraestructura: detalle(
    "infraestructura",
    "¿Depende la seguridad del servicio de esta IA?",
    "Anexo III, punto 2",
    "Operaciones o ingeniería.",
    [
      {
        id: "seguridad",
        texto: "Sí: si falla, puede haber peligro",
        ejemplo: "Control de la presión del agua, semáforos, alarmas de la red",
        ref: "Anexo III, punto 2",
      },
      { id: "eficiencia", texto: "No: solo ayuda a planificar, ahorrar o prever la demanda" },
    ],
  ),
  autoridad: detalle(
    "autoridad",
    "¿Qué hace la IA?",
    "Anexo III, puntos 6 a 8",
    "El servicio jurídico del organismo.",
    [
      {
        id: "policia",
        texto: "Ayuda a la policía a valorar riesgos, pruebas, sospechosos o víctimas",
        ejemplo: "También los polígrafos",
        ref: "Anexo III, punto 6",
      },
      {
        id: "fronteras",
        texto: "Valora riesgos o solicitudes, o identifica a personas, en fronteras, visados o asilo",
        ref: "Anexo III, punto 7",
      },
      { id: "justicia", texto: "Ayuda a jueces o árbitros a interpretar hechos o leyes", ref: "Anexo III, punto 8.a" },
      { id: "elecciones", texto: "Busca influir en el voto de la gente", ref: "Anexo III, punto 8.b" },
      { id: "administrativo", texto: "Solo hace tareas administrativas o logísticas" },
    ],
  ),
};

export const Q_ES_IA: Pregunta = {
  id: "es_ia",
  tipo: "una",
  texto: "¿Aprende de datos o decide por su cuenta?",
  opciones: SI_NO(
    "Predice, recomienda, crea contenido o decide a partir de lo que le das",
    "Sigue reglas fijas que escribió una persona, como una fórmula de Excel",
  ),
  porque: "Si solo sigue reglas fijas, el Reglamento no lo considera IA.",
  ref: "art. 3.1",
  consultar: "Quien desarrolló o vendió el programa.",
};

/* ---------- Filtro del art. 6.3 (solo Anexo III) ---------- */

export const Q_PERFILADO: Pregunta = {
  id: "perfilado",
  tipo: "una",
  texto: "¿Analiza datos de personas concretas para valorarlas o prever qué harán?",
  opciones: SI_NO(
    "Puntuar a un candidato, prever si alguien pagará",
    "Pasar documentos a otro formato, contar visitas",
  ),
  porque: "Si elabora perfiles de personas, en estos ámbitos siempre es de alto riesgo.",
  ref: "art. 6.3",
  consultar: "El proveedor de la herramienta o quien lleve la protección de datos.",
};

export const Q_INFLUYE: Pregunta = {
  id: "influye",
  tipo: "una",
  texto: "¿Lo que dice la IA pesa en la decisión final?",
  ayuda: "Piensa en lo que pasa de verdad, no en lo que dice el papel.",
  opciones: SI_NO("Casi siempre se le hace caso, aunque firme una persona", "La decisión se toma igual sin mirarla"),
  porque: "Si no influye en la decisión y solo hace una tarea menor, puede dejar de ser de alto riesgo.",
  ref: "art. 6.3",
  consultar: "Quien toma la decisión en el día a día.",
};

export const Q_TAREA_MENOR: Pregunta = {
  id: "tarea_menor",
  tipo: "varias",
  texto: "¿La IA se limita a algo de esto?",
  opciones: [
    { id: "procedimiento", texto: "Un trámite mecánico", ejemplo: "Pasar un PDF a texto", ref: "art. 6.3.a" },
    {
      id: "mejora",
      texto: "Pulir algo que una persona ya terminó",
      ejemplo: "Corregir la redacción",
      ref: "art. 6.3.b",
    },
    {
      id: "patrones",
      texto: "Avisar de decisiones que se salen de lo habitual, para que alguien las revise",
      ref: "art. 6.3.c",
    },
    {
      id: "preparatoria",
      texto: "Preparar el trabajo previo",
      ejemplo: "Ordenar expedientes por idioma",
      ref: "art. 6.3.d",
    },
  ],
  porque: "Son las cuatro tareas menores que el Reglamento deja fuera del alto riesgo.",
  ref: "art. 6.3",
  consultar: "Quien usa la herramienta a diario.",
};

export const Q_CAMBIO: Pregunta = {
  id: "cambio",
  tipo: "una",
  texto: "¿El fabricante la hace para este uso?",
  opciones: [
    {
      id: "si",
      texto: "Sí, y la dejamos como viene",
      ejemplo: "Un programa de selección que se vende para seleccionar",
    },
    {
      id: "no",
      texto: "No, o la hemos modificado a fondo",
      ejemplo: "Usar ChatGPT para puntuar currículos, o ponerle vuestra marca. Los ajustes previstos no cuentan",
      ref: "art. 25.1",
    },
  ],
  porque: "Darle un uso de alto riesgo a una herramienta que no se pensó para eso te convierte en su proveedor.",
  ref: "art. 25.1",
  consultar: "Las instrucciones y las condiciones de uso de la herramienta.",
};

/* ---------- Productos (Anexo I) ---------- */

export const Q_PRODUCTO: Pregunta = {
  id: "producto",
  tipo: "varias",
  texto: "¿Qué producto es?",
  opciones: [
    { id: "sanitario", texto: "Un producto sanitario o de diagnóstico", ref: "Anexo I, sección A" },
    { id: "juguete", texto: "Un juguete", ref: "Anexo I, sección A" },
    { id: "radio", texto: "Un aparato con wifi, Bluetooth u otra radio", ref: "Anexo I, sección A" },
    {
      id: "industrial",
      texto:
        "Un ascensor, un equipo de protección, a gas o a presión, para zonas explosivas, un barco de recreo o un teleférico",
      ref: "Anexo I, sección A",
    },
    { id: "maquina", texto: "Una máquina o un robot industrial", ref: "Anexo I, sección B" },
    {
      id: "transporte",
      texto: "Un vehículo, un tren, un avión, un dron o equipo de un buque",
      ref: "Anexo I, sección B",
    },
  ],
  porque: "El Anexo I enumera los productos que ya tienen normas europeas de seguridad.",
  ref: "Anexo I",
  consultar: "Quien lleve el marcado CE o la homologación.",
};

export const Q_SEGURIDAD: Pregunta = {
  id: "seguridad",
  tipo: "una",
  texto: "Si la IA falla, ¿puede dañar a alguien o causar destrozos?",
  opciones: [
    ...SI_NO("Ajusta una dosis, frena, detecta un obstáculo", "Solo da comodidad, ahorra energía o mejora la calidad"),
    {
      id: "es_producto",
      texto: "La IA es, ella misma, el producto regulado",
      ejemplo: "Una app que ayuda a diagnosticar",
    },
  ],
  porque:
    "Solo cuenta la IA de la que depende la seguridad del producto, o la que es en sí misma el producto regulado.",
  ref: "art. 6.1",
  consultar: "Quien hizo el análisis de riesgos del producto.",
};

export const Q_TERCEROS: Pregunta = {
  id: "terceros",
  tipo: "una",
  texto: "¿Un organismo independiente tiene que aprobar el producto antes de venderlo?",
  opciones: SI_NO(
    "Interviene un organismo notificado",
    "Basta con la declaración del fabricante, o solo se revisan las ondas de radio",
  ),
  porque: "Sin esa revisión externa obligatoria, el producto no entra en alto riesgo por esta vía.",
  ref: "art. 6.1",
  consultar: "Quien lleve el marcado CE o la homologación.",
};

/* ---------- Transparencia (art. 50) ---------- */

const FUNCION_HABLA: Opcion = {
  id: "habla",
  texto: "Conversa directamente con la gente",
  ejemplo: "Por texto o por voz",
  ref: "art. 50.1",
};
const FUNCION_GENERA: Opcion = {
  id: "genera",
  texto: "Crea textos, imágenes, audio o vídeo",
  ejemplo: "No cuenta corregir o recortar lo que ya existe",
  ref: "art. 50.2",
};

export const Q_FUNCIONES: Pregunta = {
  id: "funciones",
  tipo: "varias",
  texto: "¿Vuestra IA hace algo de esto?",
  opciones: [FUNCION_HABLA, FUNCION_GENERA],
  porque: "Quien crea una IA así tiene que diseñarla para que se note que es IA.",
  ref: "art. 50",
  consultar: "Quien la desarrolla.",
};

/** Para el chatbot: que conversa ya se sabe, falta saber si crea lo que dice. */
export const Q_REDACTA: Pregunta = {
  id: "redacta",
  tipo: "una",
  texto: "¿El chatbot redacta sus respuestas?",
  opciones: SI_NO("Las escribe o las dice la IA cada vez", "Elige entre frases que escribió una persona"),
  porque: "Lo que crea una IA tiene que llevar una marca que los programas puedan leer.",
  ref: "art. 50.2",
  consultar: "Quien lo desarrolla.",
};

export const Q_PARECE_REAL: Pregunta = {
  id: "parece_real",
  tipo: "una",
  texto: "¿Alguien podría creer que lo que creáis es auténtico?",
  opciones: SI_NO(
    "Una foto, voz o vídeo realista de personas, lugares, objetos o hechos",
    "Dibujos, iconos o montajes que nadie confundiría con algo real",
  ),
  porque: "Si parece auténtico y no lo es, hay que decir que está hecho con IA.",
  ref: "art. 50.4",
  consultar: "Quien publica las imágenes, los vídeos o los audios.",
};

export const Q_REVISION_EDITORIAL: Pregunta = {
  id: "revision",
  tipo: "una",
  texto: "Antes de publicar, ¿alguien revisa el contenido y responde de él?",
  opciones: SI_NO(
    "Lee el fondo, corrige y asume la responsabilidad",
    "Se publica solo, o únicamente se pasa el corrector",
  ),
  porque: "Con revisión humana de verdad y un responsable editorial, no hace falta avisar.",
  ref: "art. 50.4",
  consultar: "Quien publica los textos.",
};

/* ---------- Modelos de uso general (capítulo V) ---------- */

export const Q_GENERAL: Pregunta = {
  id: "general",
  tipo: "una",
  texto: "¿Vuestro modelo sirve para muchas tareas distintas?",
  opciones: SI_NO("Como los que hay detrás de ChatGPT o Gemini", "Está hecho para una sola cosa"),
  porque: "Los modelos de uso general tienen sus propias obligaciones.",
  ref: "art. 3.63",
  consultar: "El equipo que lo entrenó.",
};

export const Q_SISTEMICO: Pregunta = {
  id: "sistemico",
  tipo: "una",
  texto: "¿Es de los modelos más potentes del mercado?",
  ayuda:
    "La referencia es haber usado más de 10^25 operaciones de cálculo para entrenarlo, o que la Comisión lo haya designado.",
  opciones: SI_NO(),
  porque: "A los más potentes se les exige además controlar sus riesgos a gran escala.",
  ref: "art. 51",
  consultar: "El equipo que lo entrenó.",
};

export const Q_FECHA_MODELO: Pregunta = {
  id: "fecha_modelo",
  tipo: "una",
  texto: "¿Cuándo lo publicasteis por primera vez?",
  opciones: [
    { id: "antes", texto: "Antes del 2 de agosto de 2025" },
    { id: "despues", texto: "Ese día o más tarde" },
    { id: "sin_publicar", texto: "Todavía no está publicado", ref: "art. 2.8" },
  ],
  porque: "Los modelos anteriores tienen de plazo hasta el 2 de agosto de 2027.",
  ref: "art. 111.3",
  consultar: "El equipo que lo publicó.",
};

export const Q_ABIERTO: Pregunta = {
  id: "abierto",
  tipo: "una",
  texto: "¿Lo publicáis entero como código abierto?",
  opciones: SI_NO(
    "Licencia libre, con los pesos y la arquitectura a la vista",
    "Es cerrado, o solo se accede por una API",
  ),
  porque: "Publicarlo todo en abierto libra de dos de las cuatro obligaciones.",
  ref: "art. 53.2",
  consultar: "Quien decidió la licencia.",
};

export const Q_DEFENSA: Pregunta = {
  id: "defensa",
  tipo: "una",
  texto: "¿Se usa solo para defensa o seguridad nacional?",
  opciones: SI_NO("Sin ningún uso civil", "También tiene usos civiles o policiales"),
  porque: "El Reglamento no se aplica a lo que es exclusivamente militar, de defensa o de seguridad nacional.",
  ref: "art. 2.3",
  consultar: "Quien dirige el proyecto.",
};

/** Fuera de la defensa se evalúa como cualquier otro uso, así que hay que saber cuál es. */
export const Q_USO_CIVIL: Pregunta = {
  id: "uso_civil",
  tipo: "varias",
  texto: "¿Para qué se usa, aparte de la defensa?",
  opciones: [...USOS_HABITUALES, ...USOS_SENSIBLES].filter((o) => o.id !== "defensa"),
  porque: "Solo queda fuera del Reglamento la parte exclusivamente militar o de seguridad nacional.",
  ref: "art. 2.3",
  consultar: "Quien dirige el proyecto.",
};

/* ---------- Prácticas prohibidas (art. 5) ---------- */

/**
 * Las prácticas del art. 5, en dos pantallas de frases cortas. Cada una
 * conserva su propia respuesta (ver ADR 0002). Las letras b bis y b ter
 * las añadió el Reglamento (UE) 2026/1744 y se aplican desde el 2 de
 * diciembre de 2026.
 */
export const Q_PROHIBIDO_PERSONAS: Pregunta = {
  id: "prohibido_personas",
  tipo: "varias",
  texto: "¿Alguna de vuestras IA le hace algo de esto a la gente?",
  ayuda: "Lo normal es que no. Léelo con calma: está prohibido en toda la Unión Europea.",
  opciones: [
    {
      id: "manipular",
      texto: "Manipular o engañar a la gente de forma que decida algo que causa un daño considerable",
      ejemplo: "Aunque no sea lo que buscáis. La publicidad normal no cuenta",
      ref: "art. 5.1.a",
    },
    {
      id: "vulnerables",
      texto: "Aprovecharse de la edad, la discapacidad o la mala situación de alguien, y causarle daño",
      ref: "art. 5.1.b",
    },
    {
      id: "puntuacion",
      texto:
        "Puntuar a personas por su conducta o su forma de ser y perjudicarlas en algo sin relación, o de forma desproporcionada",
      ejemplo: "Los puntos de una tarjeta de cliente no cuentan",
      ref: "art. 5.1.c",
    },
    {
      id: "delitos",
      texto: "Predecir si alguien va a delinquir solo por su perfil o su personalidad",
      ref: "art. 5.1.d",
    },
    {
      id: "intimo",
      texto: "Crear imágenes, vídeos o audios íntimos de alguien sin su permiso",
      ejemplo: "Como «desnudar» fotos. También si ofrecéis una IA que lo permite y no lo impedís",
      ref: "art. 5.1.b bis",
    },
    {
      id: "menores",
      texto: "Crear material sexual en el que aparezcan menores, aunque sean ficticios",
      ejemplo: "También si ofrecéis una IA que lo permite y no lo impedís",
      ref: "art. 5.1.b ter",
    },
  ],
  porque: "Son prácticas prohibidas, con las multas más altas del Reglamento.",
  ref: "art. 5",
  consultar: "Quien contrató o desarrolló cada herramienta y, si hay duda, un abogado.",
  aclarar: "Comprobad que ninguna IA haga algo prohibido a la gente",
};

export const Q_PROHIBIDO_BIOMETRIA: Pregunta = {
  id: "prohibido_biometria",
  tipo: "varias",
  texto: "¿Alguna hace algo de esto con caras, cuerpos o emociones?",
  opciones: [
    {
      id: "emociones",
      texto: "Detectar las emociones de empleados o estudiantes",
      ejemplo: "Por la cara, la voz o el cuerpo. No cuenta si es por motivos médicos o de seguridad",
      ref: "art. 5.1.f",
    },
    {
      id: "caras",
      texto: "Recoger caras de internet o de cámaras, en masa, para crear una base de datos",
      ref: "art. 5.1.e",
    },
    {
      id: "categorias",
      texto:
        "Deducir por la cara, la voz o el cuerpo la raza, las ideas, la religión, la afiliación sindical o la vida sexual",
      ref: "art. 5.1.g",
    },
    {
      id: "vigilancia",
      texto: "Identificar a la gente en directo en espacios públicos, para la policía",
      ref: "art. 5.1.h",
    },
  ],
  porque: "También están prohibidas, salvo excepciones muy tasadas.",
  ref: "art. 5",
  consultar: "El proveedor de las cámaras o del programa y, si hay duda, un abogado.",
  aclarar: "Comprobad que ninguna IA haga algo prohibido con caras, voces o emociones",
};

export const Q_ORGANIZACION: Pregunta = {
  id: "organizacion",
  tipo: "una",
  texto: "¿Qué tipo de organización sois?",
  opciones: [
    {
      id: "publica",
      texto: "Una administración u organismo público",
      ejemplo: "También si actuáis en su nombre",
    },
    {
      id: "servicio_publico",
      texto: "Una entidad privada que presta servicios públicos",
      ejemplo: "Un colegio concertado, una clínica con convenio, un transporte público",
    },
    { id: "privada", texto: "Una empresa, un autónomo o una entidad sin servicios públicos" },
  ],
  porque:
    "El sector público, y quien presta sus servicios, tiene que evaluar antes el impacto en los derechos de la gente.",
  ref: "art. 27",
  consultar: "Gerencia o administración.",
};

/** Todas las preguntas, en el orden en que pueden salir. */
export const PREGUNTAS: Pregunta[] = [
  Q_USOS,
  Q_USOS_SENSIBLES,
  Q_DEFENSA,
  Q_USO_CIVIL,
  Q_ES_IA,
  Q_PAPEL,
  Q_INTERMEDIARIO,
  ...Object.values(DETALLES),
  Q_PERFILADO,
  Q_INFLUYE,
  Q_TAREA_MENOR,
  Q_PRODUCTO,
  Q_SEGURIDAD,
  Q_TERCEROS,
  Q_CAMBIO,
  Q_FUNCIONES,
  Q_REDACTA,
  Q_PARECE_REAL,
  Q_REVISION_EDITORIAL,
  Q_GENERAL,
  Q_FECHA_MODELO,
  Q_SISTEMICO,
  Q_ABIERTO,
  Q_PROHIBIDO_PERSONAS,
  Q_PROHIBIDO_BIOMETRIA,
  Q_ORGANIZACION,
];

export const NOMBRE_USO: Record<string, string> = Object.fromEntries(
  [...USOS_HABITUALES, ...USOS_SENSIBLES].map((o) => [o.id, o.texto]),
);
