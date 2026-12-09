import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// The demo depends on these repository rules. Keep them true.
const workflows = readdirSync(".github/workflows").filter((f) => f.endsWith(".yml"));
const read = (file: string) => readFileSync(file, "utf8");

describe("repository contract", () => {
  it("runs only `checks` on a pull request", () => {
    const onPullRequest = workflows.filter((f) => /^\s*pull_request(_target)?\s*:/m.test(read(`.github/workflows/${f}`)));
    expect(onPullRequest).toEqual(["checks.yml"]);
  });

  it("starts `health` only by hand or by the API", () => {
    const health = read(".github/workflows/health.yml");
    const triggers = health.slice(health.indexOf("\non:"), health.indexOf("\npermissions:"));
    expect(triggers).toMatch(/workflow_dispatch:/);
    expect(triggers).not.toMatch(/^\s*(push|pull_request|pull_request_target|schedule|workflow_run)\s*:/m);
  });

  it("offers exactly the scenarios in test/health", () => {
    const files = readdirSync("test/health")
      .filter((f) => f.endsWith(".health.test.ts"))
      .map((f) => f.replace(".health.test.ts", ""))
      .sort();
    const options = [...read(".github/workflows/health.yml").matchAll(/^ {10}- ([a-z-]+)$/gm)].map((m) => m[1]);
    expect(options).toEqual(files);
    expect(files.length).toBeGreaterThanOrEqual(4);
  });

  it("requires exactly one check, `checks`", () => {
    const protection = JSON.parse(read("demo/branch-protection.json"));
    expect(protection.required_status_checks.checks).toEqual([{ context: "checks" }]);
  });
});
