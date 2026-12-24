import { describe, expect, it } from "vitest";
import { DUDA, marca } from "../src/rules/cases";
import type { Etiqueta, Respuesta, Respuestas } from "../src/rules/types";
import { empresa, evaluar, NINGUNA } from "./ayuda";

/**
 * Casos que la revisión legal y la de código encontraron mal resueltos,
 * y las dudas una a una: qué se concluye, qué se exige y qué queda por
 * aclarar, con listas exactas para que nada se pierda sin que falle.
 */

const y = (...marcadas: string[]): Respuesta => ({ marcadas, duda: true });

/** Evalúa un único uso; las claves de `respuestas` van sin el prefijo del uso. */
function caso(uso: string, respuestas: Respuestas, organizacion: Respuesta = marca("privada")) {
  const propias = Object.fromEntries(Object.entries(respuestas).map(([k, v]) => [`${uso}/${k}`, v]));
  const habitual = ["textos", "chatbot", "imagenes", "informar", "analisis", "modelo", "otro"].includes(uso);
  const { resultados, pendientes } = evaluar(
    empresa(habitual ? { habituales: [uso] } : { sensibles: [uso] }, { ...propias, organizacion }),
  );
  const r = resultados[0];
  if (!r) throw new Error("sin resultado");
  return { ...r, dudas: [...r.pendientes, ...pendientes].map((p) => p.clave.replace(`${uso}/`, "")) };
}

const USO_ALTO = ["usar_bien", "supervision", "datos_entrada", "vigilar_uso", "guardar_registros", "avisar_plantilla"];
const CREAR_ALTO = [
  "riesgos",
  "datos",
  "documentacion",
  "eventos",
  "instrucciones",
  "diseno_supervision",
  "precision",
  "calidad",
  "conformidad",
];

describe("una duda nunca se pierde ni se da por buena", () => {
  const PRODUCTO = { papel: marca("venta"), seguridad: marca("si"), terceros: marca("si"), funciones: NINGUNA };
  const SELECCION = { papel: marca("ajena"), detalle_seleccion: marca("filtra") };
  const MODELO = { general: marca("si"), fecha_modelo: marca("despues") };

  it.each<[string, string, Respuestas, Etiqueta, string[]]>([
    ["producto sin saber cuál", "producto", { ...PRODUCTO, producto: DUDA }, "no_determinado", ["producto"]],
    ["producto A y duda", "producto", { ...PRODUCTO, producto: y("juguete") }, "alto_riesgo", ["producto"]],
    ["producto B y duda", "producto", { ...PRODUCTO, producto: y("maquina") }, "alto_riesgo", ["producto"]],
    [
      "seguridad",
      "producto",
      { ...PRODUCTO, producto: marca("juguete"), seguridad: DUDA },
      "no_determinado",
      ["seguridad"],
    ],
    [
      "terceros",
      "producto",
      { ...PRODUCTO, producto: marca("juguete"), terceros: DUDA },
      "no_determinado",
      ["terceros"],
    ],
    [
      "biometría con duda del resto, aunque lo marcado quede exento",
      "biometria",
      {
        papel: marca("ajena"),
        detalle_biometria: y("identifica"),
        perfilado: marca("no"),
        influye: marca("no"),
        tarea_menor: marca("patrones"),
      },
      "no_determinado",
      ["detalle_biometria"],
    ],
    ["cambio", "seleccion", { ...SELECCION, perfilado: marca("si"), cambio: DUDA }, "alto_riesgo", ["cambio"]],
    ["funciones", "analisis", { papel: marca("venta"), funciones: DUDA }, "no_determinado", ["funciones"]],
    ["redacta", "chatbot", { papel: marca("venta"), redacta: DUDA }, "obligaciones_transparencia", ["redacta"]],
    ["parece real", "imagenes", { papel: marca("ajena"), parece_real: DUDA }, "no_determinado", ["parece_real"]],
    ["revisión", "informar", { papel: marca("ajena"), revision: DUDA }, "no_determinado", ["revision"]],
    ["es IA", "otro", { es_ia: DUDA }, "no_determinado", ["es_ia"]],
    ["defensa", "defensa", { defensa: DUDA }, "no_determinado", ["defensa"]],
    ["uso civil", "defensa", { defensa: marca("no"), uso_civil: NINGUNA }, "no_determinado", ["uso_civil"]],
    [
      "intermediario",
      "textos",
      { papel: marca("intermediario"), intermediario: DUDA },
      "no_determinado",
      ["intermediario"],
    ],
    [
      "fecha del modelo",
      "modelo",
      { ...MODELO, fecha_modelo: DUDA, sistemico: marca("si") },
      "modelo_uso_general",
      ["fecha_modelo"],
    ],
    ["abierto", "modelo", { ...MODELO, sistemico: marca("no"), abierto: DUDA }, "modelo_uso_general", ["abierto"]],
  ])("%s", (_, uso, respuestas, etiqueta, dudas) => {
    expect(caso(uso, respuestas)).toMatchObject({ etiqueta, dudas });
  });

  it("no saber qué organización sois", () => {
    const r = caso("seleccion", { ...SELECCION, perfilado: marca("si"), cambio: marca("si") }, DUDA);
    expect(r.dudas).toEqual(["organizacion"]);
    expect(r.obligaciones).not.toContain("impacto_derechos");
  });

  it("con duda en los usos se sigue preguntando por lo prohibido", () => {
    const { pendientes } = evaluar({ ...empresa({}), usos: DUDA, prohibido_biometria: DUDA });
    expect(pendientes.map((p) => p.clave)).toEqual(["usos", "prohibido_biometria"]);
  });

  it("modelo abierto quizá de los más potentes: la exención se dice en condicional", () => {
    const r = caso("modelo", { ...MODELO, sistemico: DUDA, abierto: marca("si") });
    expect(r.razones.at(-1)?.texto).toContain("salvo que sea de los más potentes");
  });

  it("modelo quizá abierto: las dos obligaciones que dependen de eso no se dan por seguras", () => {
    const r = caso("modelo", { ...MODELO, sistemico: marca("no"), abierto: DUDA });
    expect(r.obligaciones).toEqual(["modelo_autor", "modelo_resumen"]);
  });
});

describe("casos reales de la revisión legal", () => {
  it("modelo sin publicar: todavía no hay obligaciones, y se dice cuándo empiezan (art. 2.8)", () => {
    const r = caso("modelo", { general: marca("si"), fecha_modelo: marca("sin_publicar") });
    expect(r).toMatchObject({ etiqueta: "fuera_de_ambito", obligaciones: [] });
    expect(r.razones.at(-1)?.texto).toContain("el día que lo publiquéis");
  });

  it("intermediario que duda si además la usa: no se le tranquiliza (art. 4)", () => {
    const r = caso("textos", { papel: marca("intermediario"), intermediario: y("distribuidor") });
    expect(r).toMatchObject({ etiqueta: "no_determinado", dudas: ["intermediario"] });
  });

  it("proveedor solo por cambiar el uso: obligaciones del art. 16, no las del 50", () => {
    const r = caso("seleccion", {
      papel: marca("ajena"),
      detalle_seleccion: marca("filtra"),
      perfilado: marca("si"),
      cambio: marca("no"),
    });
    expect(r.obligaciones).toEqual(expect.arrayContaining([...CREAR_ALTO, "cambiar_herramienta"]));
    expect(r.obligaciones).not.toContain("marcar_contenido");
  });

  it("una app de diagnóstico es ella misma el producto (art. 6.1.a)", () => {
    const r = caso("producto", {
      papel: marca("venta"),
      producto: marca("sanitario"),
      seguridad: marca("es_producto"),
      terceros: marca("si"),
      funciones: NINGUNA,
    });
    // Sin registro ni aviso a afectados: son del Anexo III.
    expect(r).toMatchObject({ etiqueta: "alto_riesgo", obligaciones: ["formacion", ...CREAR_ALTO, "vigilancia"] });
  });

  it("producto de las secciones A y B a la vez: manda la A", () => {
    const r = caso("producto", {
      papel: marca("venta"),
      producto: marca("maquina", "radio"),
      seguridad: marca("si"),
      terceros: marca("si"),
      funciones: NINGUNA,
    });
    expect(r.obligaciones).toContain("riesgos");
    expect(r.obligaciones).not.toContain("norma_sectorial");
  });

  it("producto que no está en el Anexo I: no es de alto riesgo", () => {
    const r = caso("producto", { papel: marca("ajena"), producto: NINGUNA });
    expect(r).toMatchObject({ etiqueta: "sin_obligaciones_especificas", obligaciones: ["formacion"] });
  });

  it("quien revende y modifica a fondo pasa a ser proveedor (art. 25.1)", () => {
    const r = caso("seleccion", {
      papel: marca("intermediario"),
      intermediario: marca("distribuidor"),
      detalle_seleccion: marca("filtra"),
      perfilado: marca("si"),
      cambio: marca("no"),
      funciones: NINGUNA,
    });
    expect(r.papeles).toEqual(["proveedor", "distribuidor"]);
    expect(r.obligaciones).toEqual(expect.arrayContaining([...CREAR_ALTO, "registro_ue", "distribuir"]));
    // Ese consejo es para quien la usa, no para quien la vende.
    expect(r.obligaciones).not.toContain("cambiar_herramienta");
  });

  it("quien revende y además la usa tiene que formar a su gente (art. 4)", () => {
    const r = caso("textos", { papel: marca("intermediario"), intermediario: marca("distribuidor", "responsable") });
    expect(r.obligaciones).toEqual(["formacion"]);
  });

  it("usar una y ofrecer otra suma los dos papeles", () => {
    const r = caso("textos", { papel: marca("ambas"), funciones: marca("genera") });
    expect(r).toMatchObject({
      papeles: ["proveedor", "responsable"],
      obligaciones: ["formacion", "marcar_contenido"],
    });
  });

  it("un corrector propio que no crea contenido no tiene que marcarlo (art. 50.2)", () => {
    expect(caso("textos", { papel: marca("venta"), funciones: NINGUNA }).obligaciones).toEqual(["formacion"]);
  });

  it("noticias con una IA propia: marcar lo que crea y, sin revisión, avisar", () => {
    const r = caso("informar", { papel: marca("propia"), revision: marca("no") });
    expect(r.obligaciones).toEqual(["formacion", "marcar_contenido", "avisar_texto"]);
  });

  it("edad y sexo: lectura prudente, y se dice", () => {
    const r = caso("biometria", {
      papel: marca("ajena"),
      detalle_biometria: marca("protegidos"),
      perfilado: marca("si"),
      cambio: marca("si"),
    });
    expect(r.etiqueta).toBe("alto_riesgo");
    expect(r.obligaciones).toContain("avisar_biometria");
    expect(r.razones.some((z) => z.texto.includes("lectura prudente"))).toBe(true);
  });

  it("infraestructuras: sin aviso a afectados, explicación ni impacto en derechos", () => {
    const r = caso("infraestructura", {
      papel: marca("ajena"),
      detalle_infraestructura: marca("seguridad"),
      perfilado: marca("no"),
      influye: marca("si"),
      cambio: marca("si"),
    });
    expect(r.obligaciones).toEqual(["formacion", ...USO_ALTO, "proteccion_datos"]);
  });

  it("seguros de vida o salud: impacto en derechos también en una empresa privada (art. 27)", () => {
    const r = caso("credito", {
      papel: marca("ajena"),
      detalle_credito: marca("seguros"),
      perfilado: marca("si"),
      cambio: marca("si"),
    });
    expect(r.obligaciones).toEqual([
      "formacion",
      ...USO_ALTO,
      "avisar_afectados",
      "explicar",
      "proteccion_datos",
      "impacto_derechos",
    ]);
  });
});
