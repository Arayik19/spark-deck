#!/usr/bin/env node
// Quality gate: runs when Claude tries to finish a turn.
// Runs typecheck / lint / test (whichever exist in package.json) if the working
// tree has changes. On failure it exits 2, which blocks the stop and feeds the
// output back to Claude so it can fix the problem.

import { execSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();

// Read hook input from stdin.
let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8") || "{}");
} catch {
  /* no input, carry on */
}

// If we already blocked once this turn, let Claude stop to avoid infinite loops.
if (input.stop_hook_active) process.exit(0);

// Only gate when there are uncommitted changes. Pure Q&A turns shouldn't run checks.
try {
  const status = execSync("git status --porcelain", { cwd, encoding: "utf8" });
  if (!status.trim()) process.exit(0);
} catch {
  process.exit(0); // not a git repo: skip
}

const pkgPath = join(cwd, "package.json");
if (!existsSync(pkgPath)) process.exit(0);
const scripts = JSON.parse(readFileSync(pkgPath, "utf8")).scripts || {};

const runner = existsSync(join(cwd, "pnpm-lock.yaml"))
  ? ["pnpm", "run"]
  : existsSync(join(cwd, "yarn.lock"))
    ? ["yarn", "run"]
    : existsSync(join(cwd, "bun.lockb")) || existsSync(join(cwd, "bun.lock"))
      ? ["bun", "run"]
      : ["npm", "run"];

// First matching script name wins for each check.
const checks = [
  ["typecheck", ["typecheck", "type-check", "tsc", "check-types"]],
  ["lint", ["lint"]],
  ["test", ["test"]],
];

const failures = [];
for (const [label, names] of checks) {
  const name = names.find((n) => scripts[n]);
  if (!name) continue;
  const res = spawnSync(runner[0], [...runner.slice(1), name], {
    cwd,
    encoding: "utf8",
    timeout: 5 * 60 * 1000,
    env: { ...process.env, CI: "true" }, // keeps Vitest/Jest out of watch mode
  });
  if (res.status !== 0) {
    const out = `${res.stdout || ""}\n${res.stderr || ""}`.trim().split("\n").slice(-40).join("\n");
    failures.push(`--- ${label} (${runner.join(" ")} ${name}) FAILED ---\n${out}`);
  }
}

if (failures.length) {
  console.error(
    "Quality gate failed. Fix these before finishing:\n\n" + failures.join("\n\n")
  );
  process.exit(2);
}
process.exit(0);
