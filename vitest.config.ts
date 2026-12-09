import { defineConfig } from "vitest/config";

// Unit tests only. The `health` scenarios run from vitest.health.config.ts,
// never in `checks`.
export default defineConfig({
  test: {
    include: ["test/unit/**/*.test.ts"],
  },
});
