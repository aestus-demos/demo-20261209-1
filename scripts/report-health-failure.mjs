#!/usr/bin/env node
// Sends ONE alert for a failed `health` run to the Aestus hook. No retry.
//
// Body fields, in this order: test, message, file, line, stack, commit.
// The body stays under 8,000 characters (Aestus cuts the payload at 8,000).
// Env: AESTUS_HOOK_URL, AESTUS_HOOK_SECRET (Actions secrets), GITHUB_SHA.
// With no URL or secret it prints the body and sends nothing.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const BODY_LIMIT = 7_500; // stays under the 8,000-character cut with room to spare
const RESULTS = ".health/results.json";
const root = process.cwd();

const scenario = existsSync(".health/scenario") ? readFileSync(".health/scenario", "utf8").trim() : "unknown";

function clean(text) {
  return text
    // eslint-disable-next-line no-control-regex -- strips ANSI colour codes
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replaceAll("file://", "")
    .replaceAll(`${root}${path.sep}`, "");
}

function firstFailure() {
  if (!existsSync(RESULTS)) return undefined;
  const results = JSON.parse(readFileSync(RESULTS, "utf8"));
  for (const file of results.testResults ?? []) {
    const failed = (file.assertionResults ?? []).find((a) => a.status === "failed");
    if (failed) {
      return { testFile: file.name, name: failed.fullName, raw: failed.failureMessages?.[0] ?? "" };
    }
    if (file.status === "failed") {
      return { testFile: file.name, name: `${scenario} (suite)`, raw: file.message ?? "" };
    }
  }
  return undefined;
}

function buildBody() {
  const commit = process.env.GITHUB_SHA ?? "unknown";
  const failure = firstFailure();
  if (!failure) {
    return {
      test: `health/${scenario}`,
      message: "The health run failed before any test reported a result.",
      file: null,
      line: null,
      stack: "",
      commit,
    };
  }

  const text = clean(failure.raw);
  const atIndex = text.search(/\n\s+at /);
  const message = (atIndex === -1 ? text : text.slice(0, atIndex)).trim();
  const frames = (atIndex === -1 ? [] : text.slice(atIndex).split("\n"))
    .map((frame) => frame.trim())
    .filter((frame) => frame.startsWith("at ") && !frame.includes("node_modules") && !frame.includes("<anonymous>"));

  // The first frame in this repository is where the failure surfaced.
  let file = path.relative(root, failure.testFile);
  let line = null;
  for (const frame of frames) {
    const match = frame.match(/\(?([^\s()]+):(\d+):\d+\)?$/);
    if (match && !path.isAbsolute(match[1])) {
      file = match[1];
      line = Number(match[2]);
      break;
    }
  }

  return {
    test: failure.name,
    message: message.slice(0, 2_000),
    file,
    line,
    stack: [message, ...frames.map((frame) => `    ${frame}`)].join("\n"),
    commit,
  };
}

function fitToLimit(body) {
  const size = () => Buffer.byteLength(JSON.stringify(body));
  if (size() > BODY_LIMIT) {
    const room = BODY_LIMIT - (size() - Buffer.byteLength(JSON.stringify(body.stack)));
    body.stack = `${body.stack.slice(0, Math.max(0, room - 40))}\n… (cut)`;
    while (size() > BODY_LIMIT) body.stack = body.stack.slice(0, -100);
  }
  return JSON.stringify(body);
}

const payload = fitToLimit(buildBody());
console.log(`Alert body (${payload.length} characters):`);
console.log(payload);

const url = process.env.AESTUS_HOOK_URL;
const secret = process.env.AESTUS_HOOK_SECRET;
if (!url || !secret) {
  console.log("AESTUS_HOOK_URL or AESTUS_HOOK_SECRET is not set: skipping the POST. Nothing was sent.");
  process.exit(0);
}

try {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${secret}` },
    body: payload,
    signal: AbortSignal.timeout(15_000),
  });
  const reply = (await res.text()).slice(0, 500);
  console.log(`Sent one alert. Hook answered ${res.status}: ${reply}`);
  if (!res.ok) process.exitCode = 1;
} catch (error) {
  console.log(`The POST failed and is not retried: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
