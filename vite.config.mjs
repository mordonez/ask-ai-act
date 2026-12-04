import { defineConfig } from "vite";
import { healthPlugin } from "./scripts/health.mjs";

export default defineConfig({ plugins: [healthPlugin()] });
