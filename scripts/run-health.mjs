#!/usr/bin/env node
// Runs ONE health scenario: `npm run health -- <scenario>`.
// A scenario is a file test/health/<scenario>.health.test.ts.
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";

const SUFFIX = ".health.test.ts";
const scenarios = readdirSync("test/health")
  .filter((file) => file.endsWith(SUFFIX))
  .map((file) => file.slice(0, -SUFFIX.length))
  .sort();

const scenario = process.argv[2];
if (!scenario || !scenarios.includes(scenario)) {
  console.error(`Unknown scenario "${scenario ?? ""}". Choose one of: ${scenarios.join(", ")}`);
  process.exit(2);
}

rmSync(".health", { recursive: true, force: true });
mkdirSync(".health");
writeFileSync(".health/scenario", scenario);

console.log(`Running health scenario: ${scenario}`);
const result = spawnSync(
  process.execPath,
  ["node_modules/vitest/vitest.mjs", "run", "--config", "vitest.health.config.ts", `test/health/${scenario}${SUFFIX}`],
  { stdio: "inherit" },
);
process.exit(result.status ?? 1);
