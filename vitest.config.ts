import { defineConfig } from "vitest/config";

// Vitest ejecuta los tests unitarios de tests/ (y de src/, si los hubiera).
export default defineConfig({ test: { include: ["tests/**/*.test.ts", "src/**/*.test.ts"] } });
