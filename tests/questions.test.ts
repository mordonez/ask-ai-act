import { describe, expect, it } from "vitest";
import { PREGUNTAS } from "../src/rules/questions";
import { enlaceLegal, RECURSOS } from "../src/rules/resources";

const palabras = (texto: string) => texto.split(/\s+/).length;

describe("preguntas en lenguaje llano", () => {
  it.each(PREGUNTAS.map((p) => [p.id, p] as const))("%s: corta, justificada y con su cita", (_, p) => {
    expect(palabras(p.texto)).toBeLessThanOrEqual(16);
    for (const o of p.opciones) expect(palabras(o.texto), o.texto).toBeLessThanOrEqual(24);
    expect(p.ref).toMatch(/^(arts?\. \d+|Anexo [IVX]+)/);
    expect(p.porque.length).toBeGreaterThan(0);
    expect(p.consultar.length).toBeGreaterThan(0);
  });

  it("los ids no se repiten", () => {
    const ids = PREGUNTAS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PREGUNTAS) expect(new Set(p.opciones.map((o) => o.id)).size).toBe(p.opciones.length);
  });

  it("sin jerga legal en lo que se pregunta", () => {
    const jerga = /proveedor de|responsable del despliegue|introducir en el mercado|puesta en servicio|persona física/i;
    for (const p of PREGUNTAS) {
      for (const texto of [p.texto, ...p.opciones.map((o) => o.texto)]) expect(texto).not.toMatch(jerga);
    }
  });
});

describe("enlaces legales", () => {
  it.each([
    ["art. 26.7", "#art_26"],
    ["arts. 43, 47 y 48", "#art_43"],
    ["art. 5.1.b bis", "#art_5"],
    ["Anexo III, punto 4.a", "#anx_III"],
    ["Anexo I, sección A", "#anx_I"],
  ])("%s → %s", (ref, ancla) => {
    expect(enlaceLegal(ref).endsWith(ancla)).toBe(true);
  });

  it("todos los recursos son https", () => {
    for (const r of RECURSOS) expect(r.url).toMatch(/^https:\/\//);
  });
});
