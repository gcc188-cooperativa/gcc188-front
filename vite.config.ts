/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// Mesma origem da produção (D28): /api vai para o backend local.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:8080" } },
  test: {
    environment: "jsdom",
    env: { VITE_API_BASE: "http://localhost/api/v1" },
    setupFiles: ["src/test/setup.ts"],
    testTimeout: 15000,
    // RNF-11: cobertura mínima de 95% de linhas/statements/funções e 90% de ramos.
    coverage: {
      include: ["src/shared/**", "src/features/auth/**"],
      exclude: ["src/shared/api/schema.d.ts", "**/*.test.*"],
      thresholds: { lines: 95, statements: 95, functions: 95, branches: 90 },
    },
  },
});
