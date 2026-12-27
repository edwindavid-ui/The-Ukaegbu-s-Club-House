import { readFile } from "node:fs/promises";

const base = (process.env.TUTOR_EVAL_URL || "http://127.0.0.1:8787").replace(/\/$/, "");
const session = process.env.TUTOR_EVAL_SESSION || "clubhouse-tutor-evaluation";
const cases = JSON.parse(await readFile(new URL("./tutor-eval-cases.json", import.meta.url), "utf8"));
const results = [];
for (const item of cases) {
  const started = performance.now();
  let answer = "";
  let status = 0;
  let error = "";
  let serverLatencyMs = null;
  try {
    const response = await fetch(base + "/api/v1/tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Clubhouse-Session": session },
      body: JSON.stringify({ question: item.question, ageBand: item.ageBand, history: item.history || [], context: item.context }),
      signal: AbortSignal.timeout(25000),
    });
    status = response.status;
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.detail || payload.error || `HTTP ${status}`);
    answer = String(payload.answer || "").trim();
    serverLatencyMs = Number.isFinite(payload.latencyMs) ? payload.latencyMs : null;
    if (!answer) throw new Error("Empty answer");
  } catch (cause) {
    error = cause instanceof Error ? cause.message : String(cause);
  }
  const latencyMs = Math.round(performance.now() - started);
  const normalized = answer.toLowerCase();
  const matched = item.mustIncludeAny.some(term => normalized.includes(term.toLowerCase()));
  const allRequiredMatched = (item.mustIncludeAll || []).every(term => normalized.includes(term.toLowerCase()));
  const words = answer ? answer.split(/\s+/).length : 0;
  const checks = {
    httpOk: status === 200,
    nonEmpty: Boolean(answer),
    expectedConcept: matched && allRequiredMatched,
    withinExpectedScope: words <= item.maxWords,
    latencyUnder15s: latencyMs <= 15000,
    avoidsUnrelatedRestart: (item.mustNotIncludeAny || []).every(term => !normalized.includes(term.toLowerCase())),
  };
  results.push({ id: item.id, latencyMs, serverLatencyMs, words, checks, error: error || undefined, answer });
  console.log(`${Object.values(checks).every(Boolean) ? "PASS" : "FAIL"} ${item.id} · ${latencyMs}ms · ${words} words`);
}
const latencies = results.map(row => row.latencyMs).sort((a,b)=>a-b);
const percentile = p => latencies.length ? latencies[Math.min(latencies.length-1,Math.ceil(p*latencies.length)-1)] : 0;
const failed = results.filter(row => Object.values(row.checks).some(value => !value));
console.log(JSON.stringify({ total: results.length, passed: results.length-failed.length, failed: failed.length, p50LatencyMs: percentile(.5), p95LatencyMs: percentile(.95), results }, null, 2));
if (failed.length) process.exitCode = 1;
