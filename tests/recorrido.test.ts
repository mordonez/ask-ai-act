import { describe, expect, it } from "vitest";
import { KNOWN_CASES } from "../src/rules/cases";
import { classify } from "../src/rules/classify";
import { CORE_QUESTIONS, FILTER_6_3_QUESTIONS, TRANSPARENCY_QUESTIONS } from "../src/rules/questions";
import { buildRecorrido, TEMAS } from "../src/ui/recorrido";

const ALL_QUESTIONS = [...CORE_QUESTIONS, ...FILTER_6_3_QUESTIONS, ...TRANSPARENCY_QUESTIONS];

describe("recorrido", () => {
  it("cada pregunta del árbol tiene su tema corto, y no sobra ninguno", () => {
    expect(Object.keys(TEMAS).sort()).toEqual(ALL_QUESTIONS.map((q) => q.id).sort());
  });

  it("a mitad de camino: respuestas dadas, pregunta actual y tramos pendientes", () => {
    const tramos = buildRecorrido({
      answers: { exclusion_militar: "no" },
      actual: "exclusion_investigacion_desarrollo",
    });
    expect(tramos.map((t) => t.estado)).toEqual(["actual", "pendiente", "pendiente", "pendiente", "pendiente"]);
    expect(tramos[0]?.pasos.map((p) => [p.id, p.respuesta])).toEqual([
      ["exclusion_militar", "no"],
      ["exclusion_investigacion_desarrollo", undefined],
    ]);
  });

  it("conserva «no lo sé» como tal, sin convertirlo en sí o no", () => {
    const answers = { exclusion_militar: "no_se" } as const;
    const tramos = buildRecorrido({ answers, result: classify(answers) });
    expect(tramos).toHaveLength(1);
    expect(tramos[0]?.pasos[0]).toMatchObject({ respuesta: "no_se", esBase: true });
  });

  it("al terminar no quedan tramos vacíos y se señala la respuesta que cita el resultado", () => {
    const answers = { exclusion_militar: "no", exclusion_investigacion_desarrollo: "si" } as const;
    const tramos = buildRecorrido({ answers, result: classify(answers) });
    expect(tramos.flatMap((t) => t.pasos).map((p) => p.esBase)).toEqual([false, true]);
  });

  it("los casos de AESIA señalan el Anexo como base", () => {
    for (const { id, answers } of KNOWN_CASES) {
      const pasos = buildRecorrido({ answers, result: classify(answers) }).flatMap((t) => t.pasos);
      expect(pasos.filter((p) => p.esBase).map((p) => p.id)).toEqual([
        id === "bomba_insulina" ? "anexo_i" : "anexo_iii",
      ]);
    }
  });
});
