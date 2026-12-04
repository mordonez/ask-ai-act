import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

function commitDeGit() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "";
  }
}

/** Contenido de dist/health.json: el commit sale de Cloudflare Pages y, si falta, de git. */
export function contenidoHealth(env = process.env, git = commitDeGit) {
  const commit = env.CF_PAGES_COMMIT_SHA || git() || "desconocido";
  return JSON.stringify({ ok: true, commit });
}

/** Plugin de Vite: escribe health.json en la carpeta de salida del build. */
export function healthPlugin() {
  return {
    name: "health-json",
    apply: "build",
    writeBundle(opciones) {
      const dir = opciones.dir ?? "dist";
      mkdirSync(dir, { recursive: true });
      writeFileSync(`${dir}/health.json`, `${contenidoHealth()}\n`);
    },
  };
}
