import { describe, expect, it } from "vitest";
import { buildPlan } from "../src/rules/actionPlan";
import { DUDA, marca } from "../src/rules/cases";
import { recorrer } from "../src/rules/classify";
import type { Respuestas } from "../src/rules/types";
import { sanear } from "../src/ui/storage";
import { barra, etiquetaGlobal, fase, pantalla, resultado, titular } from "../src/ui/vistas";
import { empresa, evaluar, NINGUNA } from "./ayuda";

const TEXTOS = empresa({ habituales: ["textos"] }, { "textos/papel": marca("ajena") });

describe("respuestas guardadas", () => {
  it("recupera lo guardado tal cual", () => {
    expect(sanear(JSON.parse(JSON.stringify(TEXTOS)))).toEqual(TEXTOS);
  });

  it("descarta datos rotos, de otra versión o con opciones que ya no existen", () => {
    expect(sanear(null)).toEqual({});
    expect(
      sanear({
        usos: marca("<img src=x onerror=alert(1)>"),
        no_existe: NINGUNA,
        usos_sensibles: { marcadas: "seleccion", duda: false },
        prohibido_personas: null,
      }),
    ).toEqual({});
  });
});

describe("respuestas imposibles", () => {
  it.each([
    [{ marcadas: ["desarrollo", "ajena"], duda: false }],
    [{ marcadas: ["ajena"], duda: true }],
    [{ marcadas: [], duda: false }],
  ])("en una pregunta de elegir una se descarta %o", (respuesta) => {
    expect(sanear({ "textos/papel": respuesta })).toEqual({});
  });
});

describe("pantallas", () => {
  const pintarActual = (r: Respuestas) => {
    const { actual } = recorrer(r);
    if (!actual) throw new Error("ya no quedan preguntas");
    return pantalla(actual, r[actual.clave], ["textos"], { atras: true, resultado: false });
  };

  it("elegir una: la opción de no saber tiene el mismo formato que las demás", () => {
    const html = pintarActual({ usos: marca("textos"), usos_sensibles: NINGUNA });
    expect(html.match(/class="opcion"/g)).toHaveLength(7);
    expect(html).toContain("No estoy seguro");
  });

  it("casillas: «Ninguna de estas» solo se ofrece si no hay nada marcado", () => {
    expect(barra(0)).toContain("Ninguna de estas");
    expect(barra(2)).not.toContain("Ninguna de estas");
    expect(barra(2)).toContain("Continuar");
  });

  it("al volver a una pregunta contestada con duda, se señala ese botón", () => {
    expect(barra(1, { marcadas: ["textos"], duda: true })).toMatch(/aria-current="true">Del resto/);
    expect(barra(1, marca("textos"))).toMatch(/aria-current="true">Continuar/);
  });

  it("las fases avanzan en orden", () => {
    const { hechos } = recorrer(TEXTOS);
    expect(hechos.map(fase)).toEqual([0, 0, 1, 2, 2]);
  });
});

describe("resultado", () => {
  it("el titular lo marca lo más serio", () => {
    expect(etiquetaGlobal(evaluar(TEXTOS))).toBe("sin_obligaciones_especificas");
    expect(etiquetaGlobal(evaluar({ ...TEXTOS, prohibido_personas: marca("menores") }))).toBe("uso_prohibido");
    expect(etiquetaGlobal(evaluar({ ...TEXTOS, usos_sensibles: DUDA }))).toBe("no_determinado");
    expect(etiquetaGlobal({ resultados: [], pendientes: [] })).toBe("fuera_de_ambito");
  });

  it("resume cuántas cosas hay que hacer", () => {
    const evaluacion = evaluar(TEXTOS);
    expect(titular(evaluacion, buildPlan(evaluacion)).resumen).toBe("Tenéis una cosa que hacer ya.");
  });

  it("sin tareas no dice que toca lo básico", () => {
    const evaluacion = evaluar(empresa({ habituales: ["modelo"] }, { "modelo/general": marca("no") }));
    expect(titular(evaluacion, buildPlan(evaluacion)).titulo).toBe("Ahora mismo, esta ley no os pide nada");
  });

  it("explica a la vista por qué cuenta como fabricante", () => {
    const respuestas = empresa(
      { sensibles: ["seleccion"] },
      {
        "seleccion/papel": marca("ajena"),
        "seleccion/detalle_seleccion": marca("filtra"),
        "seleccion/perfilado": marca("si"),
        "seleccion/cambio": marca("no"),
        "seleccion/funciones": NINGUNA,
        organizacion: marca("privada"),
      },
    );
    const html = resultado(recorrer(respuestas), evaluar(respuestas), respuestas);
    expect(html).toMatch(/class="aviso">[^<]*como si la hubierais fabricado/);
    expect(html).toContain("Por contar como fabricantes");
  });

  it("dice que es un piloto sin validar por un jurista y deja cambiar cada respuesta", () => {
    const recorrido = recorrer(TEXTOS);
    const html = resultado(recorrido, evaluar(TEXTOS), TEXTOS);
    expect(html).toContain("ningún jurista las ha validado");
    for (const { clave } of recorrido.hechos) expect(html).toContain(`data-ir="${clave}"`);
  });
});
