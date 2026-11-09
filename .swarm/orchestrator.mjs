#!/usr/bin/env node
/**
 * NUR Finance AI Swarm — Master Orchestrator
 *
 * Reads NUR_FINANCE_MASTER.md for pending tasks, decomposes them via Ollama (Hermes 3),
 * dispatches subtasks to coding agents (Aider, OpenCode), monitors progress,
 * and commits results. Runs 24/7 with no API costs.
 *
 * Usage:
 *   node .swarm/orchestrator.mjs                  # interactive mode
 *   node .swarm/orchestrator.mjs --daemon          # background loop
 *   node .swarm/orchestrator.mjs --task "fix X"    # single task
 */

import { readFileSync, writeFileSync, readdirSync, renameSync, mkdirSync, existsSync } from "fs";
import { join, resolve } from "path";
import { execSync, spawn } from "child_process";
import { randomUUID } from "crypto";

// ── Config ───────────────────────────────────────────────────────────────────
const ROOT = resolve(import.meta.dirname, "..");
const CONFIG = JSON.parse(readFileSync(join(ROOT, ".swarm", "config.json"), "utf-8"));
const OLLAMA = CONFIG.ollama.baseUrl;
const PENDING = join(ROOT, CONFIG.taskQueue.pendingDir);
const ACTIVE = join(ROOT, CONFIG.taskQueue.activeDir);
const COMPLETED = join(ROOT, CONFIG.taskQueue.completedDir);
const LOGS = join(ROOT, ".swarm", "logs");

for (const d of [PENDING, ACTIVE, COMPLETED, LOGS]) {
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
}

// ── Ollama Chat ──────────────────────────────────────────────────────────────
async function ollamaChat(model, messages, options = {}) {
  const body = { model, messages, stream: false, ...options };
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.message?.content ?? "";
}

async function ollamaHealth() {
  try {
    const res = await fetch(`${OLLAMA}/api/tags`);
    if (!res.ok) return { ok: false, models: [] };
    const data = await res.json();
    return { ok: true, models: (data.models || []).map((m) => m.name) };
  } catch {
    return { ok: false, models: [] };
  }
}

// ── ROADMAP Parser ───────────────────────────────────────────────────────────
function parsePendingTasks() {
  const roadmap = readFileSync(join(ROOT, CONFIG.swarm.roadmapFile), "utf-8");
  const tasks = [];
  let currentPhase = "";
  for (const line of roadmap.split("\n")) {
    const phaseMatch = line.match(/^## (Phase \d+ — .+)/);
    if (phaseMatch) {
      currentPhase = phaseMatch[1];
      continue;
    }
    const taskMatch = line.match(/^- \[ \] (.+)/);
    if (taskMatch) {
      tasks.push({ phase: currentPhase, description: taskMatch[1], raw: line.trim() });
    }
  }
  return tasks;
}

// ── Task Queue ───────────────────────────────────────────────────────────────
function createTask(description, agent = "aider", priority = "normal") {
  const task = {
    id: randomUUID().slice(0, 8),
    description,
    agent,
    priority,
    status: "pending",
    createdAt: new Date().toISOString(),
    attempts: 0,
    maxRetries: CONFIG.taskQueue.maxRetries,
  };
  writeFileSync(join(PENDING, `${task.id}.json`), JSON.stringify(task, null, 2));
  log(`TASK_CREATED`, `[${task.id}] ${description} → ${agent}`);
  return task;
}

function listTasks(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf-8")));
}

function moveTask(taskId, fromDir, toDir, updates = {}) {
  const src = join(fromDir, `${taskId}.json`);
  const dst = join(toDir, `${taskId}.json`);
  const task = JSON.parse(readFileSync(src, "utf-8"));
  Object.assign(task, updates, { updatedAt: new Date().toISOString() });
  writeFileSync(dst, JSON.stringify(task, null, 2));
  try { renameSync(src, src + ".moved"); } catch { /* already moved */ }
  return task;
}

// ── Agent Dispatch ───────────────────────────────────────────────────────────
function runAider(prompt, files = []) {
  const addFiles = files.map((f) => `--file ${f}`).join(" ");
  const cmd = `aider --model ollama_chat/qwen2.5-coder:7b --no-auto-commits --yes --message "${prompt.replace(/"/g, '\\"')}" ${addFiles}`;
  log("AIDER_EXEC", cmd);
  try {
    const output = execSync(cmd, { cwd: ROOT, timeout: 300_000, encoding: "utf-8", stdio: "pipe" });
    return { ok: true, output };
  } catch (err) {
    return { ok: false, output: err.stdout || err.message };
  }
}

function runOpenCode(prompt) {
  log("OPENCODE_EXEC", prompt.slice(0, 100));
  try {
    const output = execSync(`opencode "${prompt.replace(/"/g, '\\"')}"`, {
      cwd: ROOT, timeout: 300_000, encoding: "utf-8", stdio: "pipe",
      env: { ...process.env, OPENCODE_MODEL: "ollama/qwen2.5-coder:7b" },
    });
    return { ok: true, output };
  } catch (err) {
    return { ok: false, output: err.stdout || err.message };
  }
}

// ── Decompose via Hermes/Ollama ──────────────────────────────────────────────
async function decomposeTask(description) {
  const systemPrompt = `You are the NUR Finance AI Swarm orchestrator. Your job is to break down
a high-level task into concrete, actionable subtasks that a coding agent (Aider) can execute.

Rules:
- Each subtask must be a single, focused change (one file or one function)
- Include the target file path when known
- Never modify .env, .env.local, or contracts/NurCoin.sol
- Always include "run npx tsc --noEmit" as the final subtask
- Output ONLY a JSON array of objects: [{"description": "...", "files": ["path1"], "agent": "aider"}]`;

  const response = await ollamaChat(CONFIG.ollama.models.orchestrator, [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Decompose this task:\n\n${description}\n\nProject structure: Next.js 16 App Router, src/lib/ for utilities, src/app/api/ for API routes, src/app/ for pages.` },
  ]);

  try {
    const match = response.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
  } catch { /* fall through */ }
  return [{ description, files: [], agent: "aider" }];
}

// ── Code Review via Ollama ───────────────────────────────────────────────────
async function reviewChanges() {
  try {
    const diff = execSync("git diff --staged", { cwd: ROOT, encoding: "utf-8" });
    if (!diff.trim()) return { approved: true, feedback: "no changes" };

    const review = await ollamaChat(CONFIG.ollama.models.reviewer, [
      { role: "system", content: "You are a TypeScript code reviewer for NUR Finance. Check for: type errors, security issues (XSS, injection), broken imports, missing error handling. Reply with JSON: {\"approved\": true/false, \"issues\": [\"issue1\"]}" },
      { role: "user", content: `Review this diff:\n\n${diff.slice(0, 8000)}` },
    ]);

    try {
      const match = review.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
    } catch { /* fall through */ }
    return { approved: true, feedback: review };
  } catch {
    return { approved: true, feedback: "no diff" };
  }
}

// ── Logging ──────────────────────────────────────────────────────────────────
function log(tag, message) {
  const ts = new Date().toISOString();
  const line = `[${ts}] [${tag}] ${message}`;
  console.log(line);
  const logFile = join(LOGS, `${new Date().toISOString().split("T")[0]}.log`);
  try { writeFileSync(logFile, line + "\n", { flag: "a" }); } catch { /* ok */ }
}

// ── Main Loop ────────────────────────────────────────────────────────────────
async function processNextTask() {
  const pending = listTasks(PENDING);
  if (pending.length === 0) {
    log("IDLE", "No pending tasks");
    return false;
  }

  const task = pending.sort((a, b) => {
    const p = { high: 0, normal: 1, low: 2 };
    return (p[a.priority] ?? 1) - (p[b.priority] ?? 1);
  })[0];

  log("DISPATCH", `Processing [${task.id}] ${task.description}`);
  moveTask(task.id, PENDING, ACTIVE, { status: "active", attempts: task.attempts + 1 });

  let result;
  if (task.agent === "opencode") {
    result = runOpenCode(task.description);
  } else {
    result = runAider(task.description, task.files || []);
  }

  if (result.ok) {
    // Type check
    try {
      execSync("npx tsc --noEmit", { cwd: ROOT, encoding: "utf-8", stdio: "pipe" });
      moveTask(task.id, ACTIVE, COMPLETED, { status: "completed", output: result.output.slice(0, 2000) });
      log("COMPLETED", `[${task.id}] Success`);

      // Auto-commit
      try {
        execSync("git add -A", { cwd: ROOT });
        execSync(`git commit -m "swarm: ${task.description.slice(0, 72)}"`, { cwd: ROOT });
        log("COMMITTED", `[${task.id}]`);
      } catch { log("COMMIT_SKIP", `[${task.id}] nothing to commit`); }

      return true;
    } catch (tscErr) {
      log("TSC_FAIL", `[${task.id}] tsc errors after change — reverting`);
      try { execSync("git checkout -- .", { cwd: ROOT }); } catch { /* ok */ }
      if (task.attempts < task.maxRetries) {
        moveTask(task.id, ACTIVE, PENDING, { status: "pending" });
        log("RETRY", `[${task.id}] attempt ${task.attempts + 1}/${task.maxRetries}`);
      } else {
        moveTask(task.id, ACTIVE, COMPLETED, { status: "failed", error: "tsc failed after max retries" });
        log("FAILED", `[${task.id}] max retries exhausted`);
      }
      return false;
    }
  } else {
    if (task.attempts < task.maxRetries) {
      moveTask(task.id, ACTIVE, PENDING, { status: "pending" });
      log("RETRY", `[${task.id}] agent failed, retrying`);
    } else {
      moveTask(task.id, ACTIVE, COMPLETED, { status: "failed", error: result.output.slice(0, 1000) });
      log("FAILED", `[${task.id}] ${result.output.slice(0, 200)}`);
    }
    return false;
  }
}

async function seedFromRoadmap() {
  const roadmapTasks = parsePendingTasks();
  const existingPending = listTasks(PENDING);
  const existingDescs = new Set(existingPending.map((t) => t.description));

  let seeded = 0;
  for (const rt of roadmapTasks) {
    if (!existingDescs.has(rt.description)) {
      createTask(rt.description);
      seeded++;
    }
  }
  if (seeded > 0) log("SEED", `Added ${seeded} tasks from NUR_FINANCE_MASTER.md`);
}

async function daemon() {
  log("START", "NUR Finance AI Swarm Orchestrator v1.0 — daemon mode");

  const health = await ollamaHealth();
  if (!health.ok) {
    log("ERROR", "Ollama not running at " + OLLAMA + " — start with: ollama serve");
    process.exit(1);
  }
  log("OLLAMA", `Connected — models: ${health.models.join(", ") || "(none pulled yet)"}`);

  const requiredModels = [CONFIG.ollama.models.orchestrator, CONFIG.ollama.models.coder];
  for (const model of requiredModels) {
    if (!health.models.some((m) => m.startsWith(model.split(":")[0]))) {
      log("WARN", `Model ${model} not found — run: ollama pull ${model}`);
    }
  }

  await seedFromRoadmap();

  while (true) {
    try {
      const processed = await processNextTask();
      if (!processed) {
        // If there was nothing to do or it failed, wait longer
        await new Promise((r) => setTimeout(r, CONFIG.taskQueue.pollIntervalMs * 2));
      } else {
        // Quick turnaround for next task
        await new Promise((r) => setTimeout(r, 5000));
      }
    } catch (err) {
      log("ERROR", err.message);
      await new Promise((r) => setTimeout(r, 60_000));
    }
  }
}

async function singleTask(description) {
  log("START", `Single task: ${description}`);
  const health = await ollamaHealth();
  if (!health.ok) {
    log("ERROR", "Ollama not running");
    process.exit(1);
  }

  log("DECOMPOSE", "Breaking down task via Hermes...");
  const subtasks = await decomposeTask(description);
  log("PLAN", `${subtasks.length} subtask(s)`);

  for (const sub of subtasks) {
    createTask(sub.description, sub.agent || "aider");
  }

  while (listTasks(PENDING).length > 0 || listTasks(ACTIVE).length > 0) {
    await processNextTask();
    await new Promise((r) => setTimeout(r, 3000));
  }

  const completed = listTasks(COMPLETED);
  const succeeded = completed.filter((t) => t.status === "completed").length;
  const failed = completed.filter((t) => t.status === "failed").length;
  log("DONE", `${succeeded} succeeded, ${failed} failed out of ${completed.length} total`);
}

async function status() {
  const health = await ollamaHealth();
  console.log("\n=== NUR Finance AI Swarm Status ===\n");
  console.log(`Ollama:    ${health.ok ? "✓ running" : "✗ offline"}`);
  console.log(`Models:    ${health.models.join(", ") || "(none)"}`);
  console.log(`Pending:   ${listTasks(PENDING).length}`);
  console.log(`Active:    ${listTasks(ACTIVE).length}`);
  console.log(`Completed: ${listTasks(COMPLETED).length}`);
  console.log(`Roadmap:   ${parsePendingTasks().length} unchecked items`);
  console.log();
}

// ── CLI ──────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
if (args.includes("--daemon")) {
  daemon();
} else if (args.includes("--task")) {
  const idx = args.indexOf("--task");
  const desc = args[idx + 1];
  if (!desc) { console.error("Usage: --task \"description\""); process.exit(1); }
  singleTask(desc);
} else if (args.includes("--seed")) {
  seedFromRoadmap().then(() => console.log("Seeded from NUR_FINANCE_MASTER.md"));
} else if (args.includes("--status")) {
  status();
} else {
  console.log(`
NUR Finance AI Swarm Orchestrator

Commands:
  node .swarm/orchestrator.mjs --status    Show swarm status
  node .swarm/orchestrator.mjs --seed      Seed tasks from NUR_FINANCE_MASTER.md
  node .swarm/orchestrator.mjs --task "X"  Run a single task
  node .swarm/orchestrator.mjs --daemon    Start 24/7 daemon loop

Requirements:
  1. Ollama running: ollama serve
  2. Models pulled: ollama pull hermes3:8b && ollama pull qwen2.5-coder:7b
  3. Aider on PATH: aider --version
`);
}
