#!/usr/bin/env node
/**
 * NUR Finance AI Swarm — Inter-Agent Communication Bridge
 *
 * Lightweight HTTP server that lets all AI agents (Hermes, Aider, Kilo Code,
 * Cline, Claude Code, OpenCode) communicate through a shared message bus.
 *
 * Each agent can:
 *   POST /message   — send a message to another agent or broadcast
 *   GET  /messages   — poll for messages addressed to them
 *   POST /task       — submit a task to the queue
 *   GET  /tasks      — list task queue status
 *   GET  /status     — swarm health check
 *   POST /artifact   — share a code artifact (file content, diff, etc.)
 *   GET  /artifacts  — list shared artifacts
 *
 * Usage:
 *   node .swarm/bridge.mjs                    # start on port 7777
 *   node .swarm/bridge.mjs --port 8888        # custom port
 */

import { createServer } from "http";
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "fs";
import { join, resolve } from "path";
import { randomUUID } from "crypto";

const ROOT = resolve(import.meta.dirname, "..");
const PORT = parseInt(process.argv.find((a, i) => process.argv[i - 1] === "--port") || "7777");

// In-memory stores (persisted to .swarm/ on shutdown)
const messages = [];
const artifacts = [];
const agents = new Map(); // agentId → { name, lastSeen, capabilities }

const TASKS_DIR = join(ROOT, ".swarm", "tasks");
for (const sub of ["pending", "active", "completed"]) {
  const d = join(TASKS_DIR, sub);
  if (!existsSync(d)) mkdirSync(d, { recursive: true });
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try { resolve(JSON.parse(body)); }
      catch { reject(new Error("invalid JSON")); }
    });
  });
}

function json(res, data, status = 200) {
  res.writeHead(status, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
  res.end(JSON.stringify(data));
}

function listTaskFiles(subdir) {
  const dir = join(TASKS_DIR, subdir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf-8")));
}

// ── Routes ───────────────────────────────────────────────────────────────────
const routes = {
  // Agent registration / heartbeat
  "POST /register": async (req, res) => {
    const { name, capabilities } = await parseBody(req);
    const id = name || randomUUID().slice(0, 8);
    agents.set(id, { name: id, lastSeen: Date.now(), capabilities: capabilities || [] });
    json(res, { agentId: id, registered: true });
  },

  // Send a message to another agent (or broadcast with to: "*")
  "POST /message": async (req, res) => {
    const msg = await parseBody(req);
    const entry = {
      id: randomUUID().slice(0, 8),
      from: msg.from || "anonymous",
      to: msg.to || "*",
      type: msg.type || "text",
      content: msg.content,
      timestamp: new Date().toISOString(),
      read: false,
    };
    messages.push(entry);
    if (messages.length > 1000) messages.splice(0, messages.length - 500);
    json(res, { sent: true, messageId: entry.id });
  },

  // Poll messages for a specific agent
  "GET /messages": (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const agentId = url.searchParams.get("agent") || "*";
    const since = url.searchParams.get("since") || "1970-01-01T00:00:00Z";
    const relevant = messages.filter(
      (m) =>
        (m.to === agentId || m.to === "*") &&
        m.timestamp > since
    );
    json(res, { messages: relevant.slice(-50) });
  },

  // Submit a task
  "POST /task": async (req, res) => {
    const task = await parseBody(req);
    const entry = {
      id: randomUUID().slice(0, 8),
      description: task.description,
      agent: task.agent || "coder",
      priority: task.priority || "normal",
      status: "pending",
      createdAt: new Date().toISOString(),
      submittedBy: task.from || "bridge",
      attempts: 0,
      maxRetries: 3,
    };
    writeFileSync(join(TASKS_DIR, "pending", `${entry.id}.json`), JSON.stringify(entry, null, 2));
    json(res, { created: true, taskId: entry.id }, 201);
  },

  // List tasks
  "GET /tasks": (req, res) => {
    json(res, {
      pending: listTaskFiles("pending"),
      active: listTaskFiles("active"),
      completed: listTaskFiles("completed").slice(-20),
    });
  },

  // Share a code artifact
  "POST /artifact": async (req, res) => {
    const art = await parseBody(req);
    const entry = {
      id: randomUUID().slice(0, 8),
      type: art.type || "code",
      name: art.name || "unnamed",
      content: art.content,
      from: art.from || "anonymous",
      timestamp: new Date().toISOString(),
    };
    artifacts.push(entry);
    if (artifacts.length > 200) artifacts.splice(0, artifacts.length - 100);
    json(res, { stored: true, artifactId: entry.id }, 201);
  },

  // List artifacts
  "GET /artifacts": (req, res) => {
    json(res, { artifacts: artifacts.slice(-50).map(({ content, ...rest }) => rest) });
  },

  // Swarm status
  "GET /status": async (req, res) => {
    let ollamaOk = false;
    let ollamaModels = [];
    try {
      const r = await fetch("http://localhost:11434/api/tags");
      if (r.ok) {
        ollamaOk = true;
        const d = await r.json();
        ollamaModels = (d.models || []).map((m) => m.name);
      }
    } catch { /* offline */ }

    json(res, {
      swarm: "NUR Finance AI Swarm",
      bridge: { port: PORT, uptime: process.uptime() },
      ollama: { ok: ollamaOk, models: ollamaModels },
      agents: Object.fromEntries(agents),
      tasks: {
        pending: listTaskFiles("pending").length,
        active: listTaskFiles("active").length,
        completed: listTaskFiles("completed").length,
      },
      messages: { total: messages.length, unread: messages.filter((m) => !m.read).length },
      artifacts: { total: artifacts.length },
    });
  },
};

// ── Server ───────────────────────────────────────────────────────────────────
const server = createServer(async (req, res) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  const key = `${req.method} ${req.url.split("?")[0]}`;
  const handler = routes[key];

  if (handler) {
    try { await handler(req, res); }
    catch (err) { json(res, { error: err.message }, 400); }
  } else {
    json(res, {
      error: "not found",
      endpoints: Object.keys(routes),
    }, 404);
  }
});

server.listen(PORT, () => {
  console.log(`\n  NUR Finance AI Swarm Bridge`);
  console.log(`  Listening on http://localhost:${PORT}`);
  console.log(`  Endpoints: ${Object.keys(routes).join(", ")}`);
  console.log(`\n  Any AI agent can POST/GET to coordinate work.\n`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down bridge...");
  try {
    writeFileSync(join(ROOT, ".swarm", "bridge-state.json"), JSON.stringify({ messages: messages.slice(-100), artifacts: artifacts.slice(-50) }, null, 2));
  } catch { /* ok */ }
  process.exit(0);
});
