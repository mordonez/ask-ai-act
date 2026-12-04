import { describe, expect, it } from "vitest";
import { contenidoHealth } from "../scripts/health.mjs";

describe("health.json del build", () => {
  it("usa el commit que pone Cloudflare Pages", () => {
    expect(JSON.parse(contenidoHealth({ CF_PAGES_COMMIT_SHA: "abc1234def" }, () => "otro"))).toEqual({
      ok: true,
      commit: "abc1234def",
    });
  });

  it("sin variable, cae al commit de git", () => {
    expect(JSON.parse(contenidoHealth({}, () => "1234567890"))).toEqual({ ok: true, commit: "1234567890" });
  });

  it("sin ninguno de los dos, dice «desconocido»", () => {
    expect(JSON.parse(contenidoHealth({}, () => ""))).toEqual({ ok: true, commit: "desconocido" });
  });
});
