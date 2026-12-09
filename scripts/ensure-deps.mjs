// Installs the locked dependencies once when they are missing, so `npm run lint`,
// `npm test` and `npm run build` work in a fresh checkout or sandbox without a
// separate install step. A no-op when node_modules is already installed.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (!existsSync("node_modules/.package-lock.json")) {
  console.log("Dependencies are missing: running npm ci once.");
  const result = spawnSync("npm", ["ci", "--no-audit", "--no-fund", "--loglevel=error"], { stdio: "inherit" });
  process.exit(result.status ?? 1);
}
