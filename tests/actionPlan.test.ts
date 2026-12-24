import { describe, expect, it } from "vitest";
import { buildPlan, OBLIGACIONES, otrasNormas } from "../src/rules/actionPlan";
import { DUDA, marca } from "../src/rules/cases";
import { buildCsv } from "../src/rules/exportCsv";
import type { Respuestas } from "../src/rules/types";
import { empresa, evaluar, NINGUNA } from "./ayuda";

const SELECCION: Respuestas = {
  "seleccion/papel": marca("ajena"),
  "seleccion/detalle_seleccion": marca("filtra"),
  "seleccion/perfilado": marca("si"),
  "seleccion/cambio": marca("si"),
  organizacion: marca("privada"),
};
const PRODUCTO: Respuestas = {
  "producto/papel": marca("venta"),
  "producto/producto": marca("sanitario"),
  "producto/seguridad": marca("si"),
  "producto/terceros": marca("si"),
  "producto/funciones": NINGUNA,
};
const TEXTOS: Respuestas = { "textos/papel": marca("ajena") };
const plan = (r: Respuestas) => buildPlan(evaluar(r));

describe("plan", () => {
  it("toda obligación tiene título, explicación y cita", () => {
    for (const o of Object.values(OBLIGACIONES)) {
      expect(o.titulo && o.como).toBeTruthy();
      expect(o.ref).toMatch(/^arts?\. \d+/);
    }
  });

  it("junta las repetidas y dice qué usos las provocan", () => {
    const { ahora } = plan(empresa({ habituales: ["textos"], sensibles: ["seleccion"] }, { ...TEXTOS, ...SELECCION }));
    expect(ahora.map((t) => t.id)).toEqual(["formacion"]);
    expect(ahora[0]?.usos).toHaveLength(2);
  });

  it("separa lo de hoy de lo que llega con fecha", () => {
    const { ahora, despues } = plan(empresa({ sensibles: ["seleccion"] }, SELECCION));
    expect(ahora.map((t) => t.desde)).toEqual(["Ya"]);
    expect(new Set(despues.map((t) => t.desde))).toEqual(new Set(["2 de diciembre de 2027"]));
  });

  it("los productos del Anexo I van a 2028", () => {
    const { despues } = plan(empresa({ sensibles: ["producto"] }, PRODUCTO));
    expect(new Set(despues.map((t) => t.desde))).toEqual(new Set(["2 de agosto de 2028"]));
  });

  it("dos usos con fechas distintas: cada uno conserva la suya", () => {
    const { despues } = plan(
      empresa(
        { sensibles: ["seleccion", "producto"] },
        { ...SELECCION, "seleccion/papel": marca("venta"), "seleccion/funciones": NINGUNA, ...PRODUCTO },
      ),
    );
    const riesgos = despues.filter((t) => t.id === "riesgos");
    expect(riesgos.map((t) => [t.desde, t.usos.length])).toEqual([
      ["2 de diciembre de 2027", 1],
      ["2 de agosto de 2028", 1],
    ]);
  });

  it("los modelos anteriores a agosto de 2025 tienen de plazo hasta 2027 (art. 111.3)", () => {
    const con = (fecha: string) =>
      plan(
        empresa(
          { habituales: ["modelo"] },
          { "modelo/general": marca("si"), "modelo/fecha_modelo": marca(fecha), "modelo/sistemico": marca("si") },
        ),
      );
    expect(con("despues").ahora).toHaveLength(6);
    expect(con("antes").ahora).toEqual([]);
    expect(new Set(con("antes").despues.map((t) => t.desde))).toEqual(new Set(["2 de agosto de 2027"]));
  });

  it("sin saber la fecha del modelo no se afirma que ya sea exigible", () => {
    const { ahora } = plan(
      empresa(
        { habituales: ["modelo"] },
        { "modelo/general": marca("si"), "modelo/fecha_modelo": DUDA, "modelo/sistemico": marca("si") },
      ),
    );
    for (const t of ahora) expect(t.desde).toContain("o el 2 de agosto de 2027");
  });

  it("lo prohibido va primero", () => {
    const { ahora } = plan(empresa({ habituales: ["textos"] }, { ...TEXTOS, prohibido_personas: marca("manipular") }));
    expect(ahora[0]?.id).toBe("parar");
  });

  it("las dudas llegan al plan con quién puede resolverlas", () => {
    const { pendientes } = plan(empresa({ habituales: ["textos"] }, { "textos/papel": DUDA }));
    expect(pendientes[0]).toMatchObject({ clave: "textos/papel", usoNombre: expect.any(String) });
  });

  it("avisa de otras leyes solo si vienen a cuento", () => {
    const temas = (r: Respuestas) => otrasNormas(evaluar(r)).map((n) => n.tema);
    expect(temas({ usos: NINGUNA, usos_sensibles: NINGUNA })).toEqual([]);
    expect(temas(empresa({ sensibles: ["seleccion"] }, SELECCION))).toContain("Derecho laboral");
    expect(temas(empresa({ habituales: ["textos"] }, TEXTOS))).not.toContain("Derecho laboral");
  });
});

describe("CSV", () => {
  it("una fila por tarea y duda, con columnas para repartir el trabajo", () => {
    const p = plan(
      empresa({ habituales: ["textos"], sensibles: ["seleccion"] }, { ...TEXTOS, ...SELECCION, "textos/papel": DUDA }),
    );
    const filas = buildCsv(p).trimEnd().split("\r\n");
    expect(filas[0]).toBe("\uFEFFTipo;Qué hacer;Cómo;Uso de IA;Base legal;Desde;Estado;Responsable;Evidencia");
    expect(filas).toHaveLength(1 + p.ahora.length + p.despues.length + p.consejos.length + p.pendientes.length);
  });

  it("protege separadores y comillas", () => {
    const tarea = {
      id: "x",
      titulo: 'Con; separador y "comillas"',
      como: "",
      ref: "art. 4",
      desde: "Ya",
      plazo: "ya" as const,
      usos: [],
    };
    expect(buildCsv({ ahora: [tarea], despues: [], consejos: [], pendientes: [] })).toContain(
      '"Con; separador y ""comillas"""',
    );
  });
});
