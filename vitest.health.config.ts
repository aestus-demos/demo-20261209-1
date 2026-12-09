import { defineConfig } from "vitest/config";

// Health scenarios: started by scripts/run-health.mjs, one scenario at a time.
// The JSON result feeds scripts/report-health-failure.mjs.
export default defineConfig({
  test: {
    include: ["test/health/**/*.health.test.ts"],
    reporters: ["default", "json"],
    outputFile: { json: ".health/results.json" },
  },
});
