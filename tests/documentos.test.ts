import { describe, expect, it } from "vitest";
import { OBLIGACIONES } from "../src/rules/actionPlan";
import { DUDA, marca } from "../src/rules/cases";
import { recorrer } from "../src/rules/classify";
import { DOCUMENTO_DE_TAREA, type Documento, documentos } from "../src/rules/documentos";
import { NOMBRE_USO } from "../src/rules/questions";
import type { Respuestas } from "../src/rules/types";
import { resultado } from "../src/ui/vistas";
import { empresa, evaluar, NINGUNA } from "./ayuda";

const contexto = { nombres: new Proxy({}, { get: (_, k) => String(k) }) as never, revision: "hoy" };
const de = (r: Respuestas) => documentos(evaluar(r), contexto);
const ids = (r: Respuestas) => de(r).map((d) => d.id);
const texto = (d: Documento | undefined) => JSON.stringify(d?.bloques);
const buscar = (r: Respuestas, id: string) => de(r).find((d) => d.id === id);

const TEXTOS = empresa({ habituales: ["textos"] }, { "textos/papel": marca("ajena") });
const SELECCION = empresa(
  { sensibles: ["seleccion"] },
  {
    "seleccion/papel": marca("ajena"),
    "seleccion/detalle_seleccion": marca("filtra"),
    "seleccion/perfilado": marca("si"),
    "seleccion/cambio": marca("si"),
    organizacion: marca("privada"),
  },
);

describe("papeles ya escritos", () => {
  it("quien solo usa ChatGPT se lleva la guía, la formación y el inventario", () => {
    expect(ids(TEXTOS)).toEqual(["guia", "formacion", "inventario"]);
  });

  it("la guía habla de los usos de esa empresa y no de otros", () => {
    const guia = texto(buscar(TEXTOS, "guia"));
    expect(guia).toContain(NOMBRE_USO.textos);
    expect(guia).toContain("traducciones y código");
    expect(guia).not.toContain("Selección de personal");
  });

  it("alto riesgo: avisos a la plantilla y a los candidatos, y preguntas al proveedor", () => {
    expect(ids(SELECCION)).toEqual([
      "guia",
      "formacion",
      "aviso_plantilla",
      "aviso_afectados",
      "carta_proveedor",
      "inventario",
    ]);
    expect(texto(buscar(SELECCION, "carta_proveedor"))).toContain("art. 6.4");
  });

  it.each<[string, Respuestas, string]>([
    ["chatbot", { "chatbot/papel": marca("ajena") }, "aviso_chatbot"],
    ["imagenes", { "imagenes/papel": marca("ajena"), "imagenes/parece_real": marca("si") }, "aviso_imagenes"],
    ["informar", { "informar/papel": marca("ajena"), "informar/revision": marca("no") }, "aviso_texto"],
  ])("%s: su aviso", (uso, respuestas, id) => {
    expect(ids(empresa({ habituales: [uso] }, respuestas))).toContain(id);
  });

  it("chatbot ajeno: el correo pregunta por el aviso, no por el alto riesgo", () => {
    const carta = texto(
      buscar(empresa({ habituales: ["chatbot"] }, { "chatbot/papel": marca("ajena") }), "carta_proveedor"),
    );
    expect(carta).toContain("art. 50.1");
    expect(carta).not.toContain("alto riesgo");
  });

  it("cada duda sale en la lista de lo que falta por saber", () => {
    const r = { ...TEXTOS, usos_sensibles: DUDA, prohibido_personas: DUDA };
    const tabla = buscar(r, "por_aclarar")?.bloques[0];
    expect(tabla?.tipo === "tabla" && tabla.filas).toHaveLength(2);
  });

  it("sin IA o fuera del Reglamento no hay papeles que hacer", () => {
    expect(ids({ usos: NINGUNA, usos_sensibles: NINGUNA })).toEqual([]);
    expect(ids(empresa({ sensibles: ["defensa"] }, { "defensa/defensa": marca("si") }))).toEqual([]);
  });

  it("con algo prohibido, todos los papeles avisan de que no sirven para eso", () => {
    const papeles = de({ ...SELECCION, prohibido_biometria: marca("emociones") });
    expect(papeles.length).toBeGreaterThan(0);
    for (const d of papeles) {
      expect(JSON.stringify(d.bloques[0])).toContain(
        "no sirve para lo que hay que dejar de hacer: «Detectar las emociones",
      );
    }
  });

  it("quien solo vende recibe una guía de lo que ofrece, sin reglas de quien la usa", () => {
    const vende = empresa(
      { sensibles: ["seleccion"] },
      {
        "seleccion/papel": marca("venta"),
        "seleccion/detalle_seleccion": marca("redacta"),
        "seleccion/funciones": NINGUNA,
      },
    );
    const guia = texto(buscar(vende, "guia"));
    expect(guia).toContain("Qué IA creamos u ofrecemos");
    expect(guia).not.toContain("Para qué la usamos");
    expect(guia).not.toContain("no descarta a nadie");
    expect(ids(vende)).not.toContain("carta_proveedor");
  });

  it.each<[string, string, Respuestas]>([
    ["IA propia", "seleccion", { ...SELECCION, "seleccion/papel": marca("propia"), "seleccion/funciones": NINGUNA }],
    ["no saber de quién es", "seleccion", { ...SELECCION, "seleccion/papel": DUDA }],
    [
      "máquinas de la sección B",
      "producto",
      empresa(
        { sensibles: ["producto"] },
        {
          "producto/papel": marca("ajena"),
          "producto/producto": marca("maquina"),
          "producto/seguridad": marca("si"),
          "producto/terceros": marca("si"),
        },
      ),
    ],
    [
      "duda que no es de riesgo",
      "imagenes",
      empresa({ habituales: ["imagenes"] }, { "imagenes/papel": marca("ajena"), "imagenes/parece_real": DUDA }),
    ],
  ])("%s: no hay correo al proveedor", (_, __, respuestas) => {
    expect(ids(respuestas)).not.toContain("carta_proveedor");
  });

  it("el correo pregunta por el registro si sois un organismo público, y por el permiso si cambiáis el uso", () => {
    const carta = (r: Respuestas) => texto(buscar({ ...SELECCION, ...r }, "carta_proveedor"));
    expect(carta({})).not.toMatch(/art\. 49|art\. 25/);
    expect(carta({ organizacion: marca("publica") })).toContain("art. 49");
    expect(carta({ "seleccion/cambio": marca("no") })).toContain("art. 25.2");
  });

  it("quien se acoge a la excepción del 6.3 recibe el modelo para justificarla (art. 6.4)", () => {
    const exento = empresa(
      { sensibles: ["seleccion"] },
      {
        "seleccion/papel": marca("venta"),
        "seleccion/detalle_seleccion": marca("filtra"),
        "seleccion/perfilado": marca("no"),
        "seleccion/influye": marca("no"),
        "seleccion/tarea_menor": marca("procedimiento"),
        "seleccion/funciones": NINGUNA,
      },
    );
    expect(texto(buscar(exento, "justificacion"))).toContain("art. 6.3.a");
    expect(ids(SELECCION)).not.toContain("justificacion");
  });

  it("el aviso a los afectados dice que es de alto riesgo (art. 26.11)", () => {
    expect(texto(buscar(SELECCION, "aviso_afectados"))).toContain("de alto riesgo");
  });

  it("los enlaces entre tareas y papeles apuntan a cosas que existen", () => {
    for (const tarea of Object.keys(DOCUMENTO_DE_TAREA)) expect(OBLIGACIONES).toHaveProperty(tarea);
    const html = resultado(recorrer(SELECCION), evaluar(SELECCION), SELECCION);
    const enlazados = [...html.matchAll(/data-papel="(\w+)"/g)].map((m) => m[1]);
    expect(enlazados.length).toBeGreaterThan(0);
    for (const id of enlazados) expect(html).toContain(`id="papel-${id}"`);
  });
});
