import { describe, expect, it } from "vitest";
import { buildActionPlan } from "../src/rules/actionPlan";
import { KNOWN_CASES } from "../src/rules/cases";
import { classify } from "../src/rules/classify";
import type { Role } from "../src/rules/questions";
import type { ClassificationResult } from "../src/rules/types";

const ALTO_RIESGO: ClassificationResult = {
  label: "alto_riesgo",
  summary: "Sistema de alto riesgo.",
  legalRefs: ["Anexo III"],
};

describe("buildActionPlan — alto riesgo, por rol", () => {
  it("proveedor recibe las obligaciones de calidad, riesgos, datos, conformidad y documentación técnica", () => {
    const plan = buildActionPlan(ALTO_RIESGO, "proveedor");
    const obligations = plan.items.map((i) => i.obligation).join(" | ");
    expect(obligations).toContain("gestión de la calidad");
    expect(obligations).toContain("Documentación técnica");
    expect(obligations).toContain("Evaluación de conformidad");
    expect(plan.items.length).toBeGreaterThan(0);
  });

  it("responsable del despliegue recibe supervisión humana y EIDF/FRIA, no el sistema de calidad del proveedor", () => {
    const plan = buildActionPlan(ALTO_RIESGO, "responsable_despliegue");
    const obligations = plan.items.map((i) => i.obligation).join(" | ");
    expect(obligations).toContain("Supervisión humana");
    expect(obligations).toContain("derechos fundamentales");
    expect(obligations).not.toContain("Documentación técnica completa");
  });

  it("importador recibe obligaciones de verificación, no las de desarrollo del proveedor", () => {
    const plan = buildActionPlan(ALTO_RIESGO, "importador");
    const obligations = plan.items.map((i) => i.obligation).join(" | ");
    expect(obligations).toContain("Verificar que el proveedor");
  });

  it("sin rol conocido, da un conjunto combinado en vez de nada", () => {
    const plan = buildActionPlan(ALTO_RIESGO, undefined);
    expect(plan.items.length).toBeGreaterThan(0);
    expect(plan.nextAction).toContain("rol");
  });

  it("la nota de plazo es la del anexo que aplica", () => {
    const plan = buildActionPlan(ALTO_RIESGO, "proveedor");
    expect(plan.deadlineNote).toContain("2 de diciembre de 2027");
    const producto = buildActionPlan({ ...ALTO_RIESGO, legalRefs: ["Anexo I"] }, "proveedor");
    expect(producto.deadlineNote).toContain("2 de agosto de 2028");
  });
});

describe("buildActionPlan — otras clasificaciones", () => {
  it("uso_prohibido: la próxima acción es detener y consultar legal, no una checklist técnica", () => {
    const plan = buildActionPlan(
      { label: "uso_prohibido", summary: "Uso prohibido.", legalRefs: ["art. 5"] },
      undefined,
    );
    expect(plan.nextAction).toMatch(/detén|consulta/i);
  });

  it("fuera_de_ambito: no exige ninguna obligación", () => {
    const plan = buildActionPlan(
      { label: "fuera_de_ambito", summary: "Fuera de ámbito.", legalRefs: ["art. 3.1"] },
      undefined,
    );
    expect(plan.items).toHaveLength(0);
  });
});

describe("buildActionPlan — obligaciones_transparencia: solo la obligación cuyo disparador aplica", () => {
  it("solo interacción (art. 50.1) -> solo la obligación de informar, no la de marcar contenido", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.1"] },
      undefined,
    );
    expect(plan.items).toHaveLength(1);
    expect(plan.items[0]?.obligation).toContain("Informar");
  });

  it("solo marcado técnico (art. 50.2, sin publicar) -> solo la obligación de marcar, no la de divulgar ni la de informar (caso de la universidad, tras la corrección de la auditoría de cobertura)", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.2"] },
      undefined,
    );
    expect(plan.items).toHaveLength(1);
    expect(plan.items[0]?.obligation).toContain("Marcar");
  });

  it("marcado y divulgación (art. 50.2 + 50.4, contenido publicado) -> las dos obligaciones", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.2", "art. 50.4"] },
      undefined,
    );
    expect(plan.items).toHaveLength(2);
    expect(plan.items.some((i) => i.obligation.includes("Marcar"))).toBe(true);
    expect(plan.items.some((i) => i.obligation.includes("Divulgar"))).toBe(true);
  });

  it("interacción, marcado y divulgación a la vez -> las tres obligaciones", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.1", "art. 50.2", "art. 50.4"] },
      undefined,
    );
    expect(plan.items).toHaveLength(3);
  });

  it("categorización biométrica o reconocimiento de emociones (art. 50.3) -> su propia obligación", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.3"] },
      undefined,
    );
    expect(plan.items).toHaveLength(1);
    expect(plan.items[0]?.obligation).toContain("categorización biométrica");
  });
});

describe("buildActionPlan — coherente con los 5 casos reales de AESIA", () => {
  for (const knownCase of KNOWN_CASES) {
    it(`"${knownCase.title}" con rol proveedor da un plan con obligaciones de alto riesgo`, () => {
      const result = classify(knownCase.answers);
      const plan = buildActionPlan(result, "proveedor");
      expect(plan.items.length).toBeGreaterThan(5);
    });
  }
});

describe("buildActionPlan — modelo_uso_general (GPAI)", () => {
  it("sin riesgo sistémico: solo las 4 obligaciones base del art. 53", () => {
    const plan = buildActionPlan({ label: "modelo_uso_general", summary: "...", legalRefs: ["art. 53"] }, undefined);
    expect(plan.items).toHaveLength(4);
    expect(plan.items.map((i) => i.obligation).join(" | ")).toContain("derechos de autor");
  });

  it("con riesgo sistémico: las 4 base más las 4 adicionales del art. 55", () => {
    const plan = buildActionPlan(
      { label: "modelo_uso_general", summary: "...", legalRefs: ["art. 51", "art. 55"] },
      undefined,
    );
    expect(plan.items).toHaveLength(8);
    expect(plan.items.map((i) => i.obligation).join(" | ")).toContain("riesgos sistémicos");
  });

  it("incluye la fecha límite de GPAI (2025 / 2027 transitorio)", () => {
    const plan = buildActionPlan({ label: "modelo_uso_general", summary: "...", legalRefs: ["art. 53"] }, undefined);
    expect(plan.deadlineNote).toContain("2025");
    expect(plan.deadlineNote).toContain("2027");
  });
});

describe("buildActionPlan — el art. 50 reparte las obligaciones por rol", () => {
  const TODAS = ["art. 50.1", "art. 50.2", "art. 50.4", "art. 50.3"];
  const textos = (label: "obligaciones_transparencia" | "alto_riesgo", role: Role) =>
    buildActionPlan(
      { label, summary: "...", legalRefs: label === "alto_riesgo" ? ["Anexo III", ...TODAS] : TODAS },
      role,
    )
      .items.map((i) => i.obligation)
      .join(" | ");

  it.each(["obligaciones_transparencia", "alto_riesgo"] as const)("%s", (label) => {
    expect(textos(label, "proveedor")).toMatch(/Informar de que se interactúa.*Marcar/);
    expect(textos(label, "proveedor")).not.toMatch(/Divulgar|categorización biométrica/);
    expect(textos(label, "responsable_despliegue")).toMatch(/Divulgar.*categorización biométrica/);
    expect(textos(label, "responsable_despliegue")).not.toMatch(/Marcar|Informar de que se interactúa/);
  });

  it("quien solo usa ChatGPT no tiene que marcar nada: se le remite a la alfabetización (art. 4)", () => {
    const plan = buildActionPlan(
      { label: "obligaciones_transparencia", summary: "...", legalRefs: ["art. 50.2"] },
      "responsable_despliegue",
    );
    expect(plan.items).toHaveLength(0);
    expect(plan.nextAction).toContain("art. 4");
  });
});
