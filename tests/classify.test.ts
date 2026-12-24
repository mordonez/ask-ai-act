import { describe, expect, it } from "vitest";
import { CASOS_AESIA, DUDA, marca } from "../src/rules/cases";
import { recorrer } from "../src/rules/classify";
import { PREGUNTAS } from "../src/rules/questions";
import type { Respuesta, Respuestas } from "../src/rules/types";
import { empresa, evaluar, NINGUNA, resultado } from "./ayuda";

const claves = (r: Respuestas) => recorrer(r).hechos.map((p) => p.clave);

describe("casos de la guía 2 de AESIA", () => {
  it.each(CASOS_AESIA)("$titulo → alto riesgo ($fuente)", ({ uso, respuestas, ref }) => {
    const r = resultado(respuestas, uso);
    expect(r.etiqueta).toBe("alto_riesgo");
    expect(r.razones.map((z) => z.ref)).toContain(ref);
    expect(r.pendientes).toEqual([]);
  });
});

describe("el recorrido es corto", () => {
  it("quien solo usa ChatGPT contesta 5 pantallas y le queda la formación", () => {
    const respuestas = empresa({ habituales: ["textos"] }, { "textos/papel": marca("ajena") });
    expect(claves(respuestas)).toEqual([
      "usos",
      "usos_sensibles",
      "textos/papel",
      "prohibido_personas",
      "prohibido_biometria",
    ]);
    expect(resultado(respuestas, "textos")).toMatchObject({
      etiqueta: "sin_obligaciones_especificas",
      obligaciones: ["formacion"],
    });
  });

  it("sin IA, dos pantallas y nada que hacer", () => {
    const respuestas = { usos: NINGUNA, usos_sensibles: NINGUNA };
    expect(evaluar(respuestas)).toEqual({ resultados: [], pendientes: [] });
  });

  it("sin respuestas, pide la primera pregunta", () => {
    expect(recorrer({}).actual?.clave).toBe("usos");
  });

  it("cambiar una respuesta deja de usar las que ya no vienen a cuento", () => {
    const respuestas = empresa(
      { habituales: ["textos"] },
      { "textos/papel": marca("propia"), "textos/funciones": marca("habla") },
    );
    expect(resultado(respuestas, "textos").obligaciones).toContain("avisar_ia");
    const cambiadas = { ...respuestas, "textos/papel": marca("ajena") };
    expect(resultado(cambiadas, "textos").obligaciones).toEqual(["formacion"]);
  });
});

describe("ámbito (arts. 2 y 3)", () => {
  it.each<[string, Respuestas, string]>([
    ["defensa", empresa({ sensibles: ["defensa"] }, { "defensa/defensa": marca("si") }), "art. 2.3"],
    ["otro", empresa({ habituales: ["otro"] }, { "otro/es_ia": marca("no") }), "art. 3.1"],
    ["textos", empresa({ habituales: ["textos"] }, { "textos/papel": marca("desarrollo") }), "arts. 2.6 y 2.8"],
  ])("%s queda fuera y no se pregunta por usos prohibidos", (uso, respuestas, ref) => {
    const r = resultado(respuestas, uso);
    expect(r).toMatchObject({ etiqueta: "fuera_de_ambito", obligaciones: [] });
    expect(r.razones[0]?.ref).toBe(ref);
    expect(claves(respuestas)).not.toContain("prohibido_personas");
  });

  it("defensa con usos civiles: se evalúan esos usos, sin repetir los ya marcados", () => {
    const { resultados } = evaluar(
      empresa(
        { habituales: ["textos"], sensibles: ["defensa"] },
        {
          "textos/papel": marca("ajena"),
          "defensa/defensa": marca("no"),
          "defensa/uso_civil": marca("textos", "analisis"),
          "analisis/papel": marca("ajena"),
        },
      ),
    );
    expect(resultados.map((r) => r.uso)).toEqual(["textos", "analisis"]);
  });
});

describe("transparencia (art. 50) según el papel", () => {
  const caso = (uso: string, papel: string, resto: Respuestas = {}) =>
    resultado(empresa({ habituales: [uso] }, { [`${uso}/papel`]: marca(papel), ...resto }), uso);

  it("chatbot de otra empresa: la obligación es del fabricante, a quien lo usa se le aconseja comprobarlo", () => {
    const r = caso("chatbot", "ajena");
    expect(r.etiqueta).toBe("sin_obligaciones_especificas");
    expect(r.obligaciones).toEqual(["formacion", "comprobar_chatbot"]);
  });

  it("chatbot propio: avisar (50.1) y, si crea contenido, marcarlo (50.2)", () => {
    const r = caso("chatbot", "propia", { "chatbot/redacta": marca("si") });
    expect(r.etiqueta).toBe("obligaciones_transparencia");
    expect(r.obligaciones).toEqual(["formacion", "avisar_ia", "marcar_contenido"]);
  });

  it("imágenes: solo hay que avisar si parecen auténticas (50.4)", () => {
    expect(caso("imagenes", "ajena", { "imagenes/parece_real": marca("si") }).obligaciones).toContain(
      "avisar_ultrafalsificacion",
    );
    expect(caso("imagenes", "ajena", { "imagenes/parece_real": marca("no") }).etiqueta).toBe(
      "sin_obligaciones_especificas",
    );
  });

  it("texto de interés público: la revisión editorial libra del aviso (50.4)", () => {
    expect(caso("informar", "ajena", { "informar/revision": marca("no") }).obligaciones).toContain("avisar_texto");
    expect(caso("informar", "ajena", { "informar/revision": marca("si") }).obligaciones).toEqual(["formacion"]);
  });

  it("agrupar a la gente por rasgos no sensibles: aviso (50.3) sin alto riesgo", () => {
    const r = resultado(
      empresa(
        { sensibles: ["biometria"] },
        { "biometria/papel": marca("ajena"), "biometria/detalle_biometria": marca("rasgos") },
      ),
      "biometria",
    );
    expect(r).toMatchObject({
      etiqueta: "obligaciones_transparencia",
      obligaciones: ["formacion", "avisar_biometria"],
    });
  });

  it("se acumula con el alto riesgo (50.6)", () => {
    const r = resultado(
      empresa(
        { sensibles: ["biometria"] },
        {
          "biometria/papel": marca("ajena"),
          "biometria/detalle_biometria": marca("emociones"),
          "biometria/perfilado": marca("si"),
          "biometria/cambio": marca("si"),
          organizacion: marca("privada"),
        },
      ),
      "biometria",
    );
    expect(r.etiqueta).toBe("alto_riesgo");
    expect(r.obligaciones).toEqual(expect.arrayContaining(["avisar_biometria", "supervision"]));
  });
});

describe("alto riesgo: Anexo III y filtro del art. 6.3", () => {
  const seleccion = (resto: Respuestas) =>
    empresa(
      { sensibles: ["seleccion"] },
      { "seleccion/papel": marca("ajena"), "seleccion/detalle_seleccion": marca("filtra"), ...resto },
    );
  const FILTRO: Respuestas = { "seleccion/perfilado": marca("no"), "seleccion/influye": marca("no") };
  const FIN: Respuestas = { "seleccion/cambio": marca("si"), organizacion: marca("privada") };

  it("perfilar personas es siempre alto riesgo, sin más preguntas del filtro", () => {
    const respuestas = seleccion({ "seleccion/perfilado": marca("si"), ...FIN });
    expect(resultado(respuestas, "seleccion").etiqueta).toBe("alto_riesgo");
    expect(claves(respuestas)).not.toContain("seleccion/influye");
  });

  it("lectura prudente: si influye en la decisión es alto riesgo, y se dice", () => {
    const r = resultado(
      seleccion({ "seleccion/perfilado": marca("no"), "seleccion/influye": marca("si"), ...FIN }),
      "seleccion",
    );
    expect(r.etiqueta).toBe("alto_riesgo");
    expect(r.razones.at(-1)?.texto).toContain("lectura prudente");
  });

  it("una tarea menor que no influye queda fuera, y quien la usa pide la evaluación al proveedor", () => {
    const r = resultado(seleccion({ ...FILTRO, "seleccion/tarea_menor": marca("procedimiento") }), "seleccion");
    expect(r).toMatchObject({ etiqueta: "sin_obligaciones_especificas" });
    expect(r.obligaciones).toContain("pedir_evaluacion");
  });

  it("quien la crea y se acoge al filtro tiene que documentarlo y registrarlo (arts. 6.4 y 49.2)", () => {
    const r = resultado(
      seleccion({
        ...FILTRO,
        "seleccion/papel": marca("venta"),
        "seleccion/tarea_menor": marca("procedimiento"),
        "seleccion/funciones": NINGUNA,
      }),
      "seleccion",
    );
    expect(r.etiqueta).toBe("exencion_justificada");
    expect(r.obligaciones).toEqual(["documentar_exclusion", "formacion"]);
  });

  it("si no es ninguna de las cuatro tareas menores, sigue siendo alto riesgo", () => {
    expect(resultado(seleccion({ ...FILTRO, "seleccion/tarea_menor": NINGUNA, ...FIN }), "seleccion").etiqueta).toBe(
      "alto_riesgo",
    );
  });

  it("solo redactar la oferta no entra en el Anexo III", () => {
    const r = resultado(seleccion({ "seleccion/detalle_seleccion": marca("redacta") }), "seleccion");
    expect(r.etiqueta).toBe("sin_obligaciones_especificas");
  });

  it("usar ChatGPT para puntuar currículos te hace también proveedor (art. 25.1)", () => {
    const r = resultado(
      seleccion({
        "seleccion/perfilado": marca("si"),
        "seleccion/cambio": marca("no"),
        "seleccion/funciones": NINGUNA,
        organizacion: marca("privada"),
      }),
      "seleccion",
    );
    expect(r.papeles).toEqual(["proveedor", "responsable"]);
    expect(r.obligaciones).toEqual(expect.arrayContaining(["riesgos", "supervision"]));
  });

  it("evaluación de derechos fundamentales: sector público, crédito y seguros; no una empresa que selecciona (art. 27)", () => {
    const con = (tipo: string) =>
      resultado(seleccion({ "seleccion/perfilado": marca("si"), ...FIN, organizacion: marca(tipo) }), "seleccion")
        .obligaciones;
    expect(con("privada")).not.toContain("impacto_derechos");
    expect(con("servicio_publico")).toContain("impacto_derechos");
    expect(con("publica")).toEqual(expect.arrayContaining(["impacto_derechos", "registro_publico"]));

    const credito = empresa(
      { sensibles: ["credito"] },
      {
        "credito/papel": marca("ajena"),
        "credito/detalle_credito": marca("solvencia"),
        "credito/perfilado": marca("si"),
        "credito/cambio": marca("si"),
        organizacion: marca("privada"),
      },
    );
    expect(resultado(credito, "credito").obligaciones).toContain("impacto_derechos");
  });

  it("importador, distribuidor y representante reciben solo lo suyo", () => {
    for (const [papel, obligacion] of [
      ["importador", "importar"],
      ["distribuidor", "distribuir"],
      ["representante", "representar"],
    ] as const) {
      const r = resultado(
        seleccion({
          "seleccion/papel": marca("intermediario"),
          "seleccion/intermediario": marca(papel),
          "seleccion/perfilado": marca("si"),
          "seleccion/cambio": marca("si"),
        }),
        "seleccion",
      );
      expect(r).toMatchObject({ etiqueta: "alto_riesgo", obligaciones: [obligacion] });
    }
  });
});

describe("alto riesgo: productos del Anexo I (art. 6.1)", () => {
  const producto = (tipo: string, seguridad: string, terceros?: string) =>
    resultado(
      empresa(
        { sensibles: ["producto"] },
        {
          "producto/papel": marca("venta"),
          "producto/producto": marca(tipo),
          "producto/seguridad": marca(seguridad),
          "producto/terceros": terceros ? marca(terceros) : undefined,
          "producto/funciones": NINGUNA,
        },
      ),
      "producto",
    );

  it("hacen falta las dos condiciones: seguridad y revisión independiente", () => {
    expect(producto("sanitario", "si", "si").etiqueta).toBe("alto_riesgo");
    expect(producto("sanitario", "no").etiqueta).toBe("sin_obligaciones_especificas");
    expect(producto("sanitario", "si", "no").etiqueta).toBe("sin_obligaciones_especificas");
  });

  it("máquinas y transporte (sección B) siguen su norma sectorial (art. 2.2)", () => {
    expect(producto("maquina", "si", "si")).toMatchObject({
      etiqueta: "alto_riesgo",
      obligaciones: ["norma_sectorial"],
    });
  });
});

describe("modelos de uso general (arts. 51 a 55)", () => {
  const modelo = (general: Respuesta, sistemico?: Respuesta, abierto?: Respuesta) =>
    resultado(
      empresa(
        { habituales: ["modelo"] },
        {
          "modelo/general": general,
          "modelo/fecha_modelo": marca("despues"),
          "modelo/sistemico": sistemico,
          "modelo/abierto": abierto,
        },
      ),
      "modelo",
    );
  const BASE = ["modelo_documentacion", "modelo_integradores", "modelo_autor", "modelo_resumen"];

  it("cerrado: las cuatro obligaciones base", () => {
    expect(modelo(marca("si"), marca("no"), marca("no")).obligaciones).toEqual(BASE);
  });
  it("abierto: se libra de dos (art. 53.2)", () => {
    expect(modelo(marca("si"), marca("no"), marca("si")).obligaciones).toEqual(["modelo_autor", "modelo_resumen"]);
  });
  it("con riesgo sistémico no hay exención, ni se pregunta si es abierto", () => {
    expect(modelo(marca("si"), marca("si")).obligaciones).toEqual([...BASE, "modelo_notificar", "modelo_sistemico"]);
  });
  it("de una sola tarea: no es de uso general", () => {
    expect(modelo(marca("no"))).toMatchObject({ etiqueta: "sin_obligaciones_especificas", obligaciones: [] });
  });
  it("si no saben si es de los más potentes, se mantiene lo seguro y queda la duda", () => {
    const r = modelo(marca("si"), DUDA, marca("no"));
    expect(r).toMatchObject({ etiqueta: "modelo_uso_general", obligaciones: BASE });
    expect(r.pendientes.map((p) => p.clave)).toEqual(["modelo/sistemico"]);
  });
});

describe("prácticas prohibidas (art. 5)", () => {
  it("cada práctica marcada es un resultado con su letra", () => {
    const { resultados } = evaluar(
      empresa(
        { habituales: ["textos"] },
        { "textos/papel": marca("ajena"), prohibido_personas: marca("puntuacion", "intimo") },
      ),
    );
    expect(resultados.filter((r) => r.etiqueta === "uso_prohibido").map((r) => r.razones[0]?.ref)).toEqual([
      "art. 5.1.c",
      "art. 5.1.b bis",
    ]);
  });

  it("marcar una y dudar del resto: la marcada es segura y la duda se conserva", () => {
    const { resultados, pendientes } = evaluar(
      empresa(
        { habituales: ["textos"] },
        { "textos/papel": marca("ajena"), prohibido_personas: { marcadas: ["manipular"], duda: true } },
      ),
    );
    expect(resultados.some((r) => r.etiqueta === "uso_prohibido")).toBe(true);
    expect(pendientes.map((p) => p.clave)).toEqual(["prohibido_personas"]);
  });

  it("están las diez letras del artículo 5.1", () => {
    const refs = PREGUNTAS.filter((p) => p.id.startsWith("prohibido"))
      .flatMap((p) => p.opciones.map((o) => o.ref?.replace("art. 5.1.", "")))
      .sort();
    expect(refs).toEqual(["a", "b", "b bis", "b ter", "c", "d", "e", "f", "g", "h"]);
  });
});

describe("«no estoy seguro» nunca es ni sí ni no", () => {
  it("con todo en duda se llega al final sin inventar ninguna conclusión", () => {
    const conTodoMarcado: Respuestas = {
      usos: marca("textos", "chatbot", "imagenes", "informar", "analisis", "modelo", "otro"),
      usos_sensibles: marca(
        "seleccion",
        "plantilla",
        "credito",
        "educacion",
        "biometria",
        "ayudas",
        "infraestructura",
        "autoridad",
        "producto",
        "defensa",
      ),
    };
    const respuestas = new Proxy(conTodoMarcado, { get: (r, clave: string) => r[clave] ?? DUDA });
    const { resultados } = evaluar(respuestas);
    expect(resultados).toHaveLength(17);
    expect(resultados.flatMap((r) => r.obligaciones)).toEqual([]);
    for (const r of resultados) {
      expect(r.etiqueta).toBe("no_determinado");
      expect(r.pendientes.length).toBeGreaterThan(0);
    }
  });

  it.each(["seleccion/perfilado", "seleccion/influye", "seleccion/tarea_menor", "seleccion/detalle_seleccion"])(
    "duda en %s: no se determina, y dice a quién preguntar",
    (clave) => {
      const respuestas = empresa(
        { sensibles: ["seleccion"] },
        {
          "seleccion/papel": marca("ajena"),
          "seleccion/detalle_seleccion": marca("filtra"),
          "seleccion/perfilado": marca("no"),
          "seleccion/influye": marca("no"),
          "seleccion/tarea_menor": marca("mejora"),
          [clave]: DUDA,
        },
      );
      const r = resultado(respuestas, "seleccion");
      expect(r.etiqueta).toBe("no_determinado");
      expect(r.obligaciones).toContain("formacion"); // lo seguro se mantiene
      expect(r.pendientes).toHaveLength(1);
      expect(r.pendientes[0]).toMatchObject({ clave, consultar: expect.stringMatching(/.+/) });
    },
  );

  it("no saber el papel no borra un alto riesgo ya seguro", () => {
    const r = resultado(
      empresa(
        { sensibles: ["seleccion"] },
        {
          "seleccion/papel": DUDA,
          "seleccion/detalle_seleccion": marca("filtra"),
          "seleccion/perfilado": marca("si"),
        },
      ),
      "seleccion",
    );
    expect(r).toMatchObject({ etiqueta: "alto_riesgo", obligaciones: [] });
    expect(r.pendientes.map((p) => p.clave)).toEqual(["seleccion/papel"]);
  });
});
