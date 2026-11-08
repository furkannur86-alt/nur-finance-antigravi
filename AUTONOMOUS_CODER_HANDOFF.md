# NUR Finance AI Swarm — 24/7 Autonomous Coding

When Claude Code quota is exhausted, this swarm takes over. Multiple local
AI agents coordinate through a shared message bus, all running on free
local models via Ollama. Zero API cost.

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                   NUR Finance AI Swarm                        │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Orchestrator (.swarm/orchestrator.mjs)               │   │
│  │  Reads ROADMAP.md → decomposes → dispatches → commits │   │
│  └────────┬─────────────────┬────────────────┬──────────┘   │
│           │                  │                │              │
│  ┌────────▼──────┐  ┌──────▼───────┐  ┌────▼──────────┐   │
│  │ Hermes Agent  │  │    Aider     │  │   Kilo Code   │   │
│  │ (Planner)     │  │   (Coder)    │  │  (VS Code)    │   │
│  │ hermes3:8b    │  │ qwen-coder   │  │  Orchestrator │   │
│  └───────────────┘  └──────────────┘  │  mode         │   │
│                                        └───────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Bridge (.swarm/bridge.mjs) — localhost:7777          │   │
│  │  HTTP message bus: /message /task /status /artifact    │   │
│  │  Any AI agent can POST/GET to coordinate work         │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Ollama (localhost:11434) — all models local & free    │   │
│  │  hermes3:8b (planning) + qwen2.5-coder:7b (coding)   │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

## Stack

| Tool           | Purpose                         | Command                           |
|----------------|----------------------------------|-----------------------------------|
| Ollama         | Local LLM runtime                | `ollama serve`                    |
| Hermes 3 8B    | Planning & orchestration model   | `ollama pull hermes3:8b`          |
| Qwen 2.5 Coder | Code generation model           | `ollama pull qwen2.5-coder:7b`   |
| Aider          | Git-aware AI pair programmer     | `aider --model ollama_chat/...`   |
| OpenCode       | Terminal AI coding agent         | `opencode`                        |
| Hermes Agent   | Nous Research multi-agent shell  | `hermes`                          |
| Kilo Code      | VS Code autonomous agent         | VS Code extension                 |
| Cline          | VS Code autonomous agent         | VS Code extension                 |
| Continue.dev   | AI autocomplete in editor        | VS Code extension                 |

## Quick Start

```powershell
# One-click setup (installs everything):
powershell -ExecutionPolicy Bypass -File .swarm/setup-swarm.ps1

# Or manual:
ollama serve                                    # 1. Start LLM backend
ollama pull hermes3:8b                          # 2. Pull planner model
ollama pull qwen2.5-coder:7b                    # 3. Pull coder model
node .swarm/bridge.mjs                          # 4. Start message bus
node .swarm/orchestrator.mjs --daemon           # 5. Start 24/7 loop
```

## Swarm Commands

```powershell
node .swarm/orchestrator.mjs --status           # Check swarm health
node .swarm/orchestrator.mjs --seed             # Load tasks from ROADMAP.md
node .swarm/orchestrator.mjs --task "fix X"     # Run a single task
node .swarm/orchestrator.mjs --daemon           # Start 24/7 daemon
```

## Inter-Agent Communication

The bridge server (port 7777) lets ANY AI agent join the swarm:

```bash
# Register an agent
curl -X POST localhost:7777/register -d '{"name":"my-agent","capabilities":["code"]}'

# Send a message to the coder
curl -X POST localhost:7777/message -d '{"from":"planner","to":"coder","content":"implement X"}'

# Submit a task
curl -X POST localhost:7777/task -d '{"description":"add error handling to sec.ts","agent":"aider"}'

# Check swarm status
curl localhost:7777/status
```

## What to Feed the Agents

Point them at these files in order:

1. **ROADMAP.md** — master todo with `[ ]` items = remaining work
2. **README.md** — architecture overview, 3 routes, 33 panels
3. **src/lib/** — existing utilities (api-key-vault, disclaimers, sec.ts, broker-gateway, metrics)
4. **contracts/NurCoin.sol** — ERC-20 token (read-only reference, don't modify without Hardhat tests)

## Priority Tasks for Local Agents

### Batch A — API Routes [DONE]
- `/api/quant/ingest` — created (372552c)
- `/api/quant/iasam-signals` — created (372552c)
- `/api/quant/backtest` — created (372552c)

### Batch B — Claude Hooks [DONE]
- `.claude/hooks/protect-env.cjs` — created (4c53b48)
- `.claude/hooks/tsc-check.cjs` — created (4c53b48)

### Batch C — TTS & Media [REMAINING]
```
/ask In src/lib/media/marketRecapRenderer.ts, add WordBoundary metadata
parsing from msedge-tts. The TTS toFile() method can return metadata
with word timings. Parse these to generate subtitle SRT data alongside
the audio.
```

## Aider Tips

- Use `/add <file>` to add files to context before asking questions
- Use `/run npx tsc --noEmit` to typecheck after changes
- Use `/diff` to review pending changes before committing
- Use `/undo` to revert the last AI edit
- Set `--no-auto-commits` to review before committing

## OpenCode Tips

- Run `opencode` in the project root
- It reads the codebase automatically
- Use `@file.ts` to reference specific files in prompts
- Supports Ollama backend: set `OPENCODE_MODEL=ollama/qwen2.5-coder:7b`

## VS Code Extensions (Manual Install)

1. **Continue.dev** — AI autocomplete + chat with local Ollama models
2. **Cline** — Autonomous coding agent in VS Code sidebar
3. **Kilo Code** — Fork of Cline with extended features

Install from VS Code marketplace (`Ctrl+Shift+X`), then configure each
to use Ollama endpoint `http://localhost:11434` with model `qwen2.5-coder:7b`.

## Rules for All Agents

- **Never modify `.env` or `.env.local`** — secrets are user-managed
- **Run `npx tsc --noEmit` after every change** — zero errors policy
- **Don't touch `contracts/NurCoin.sol`** without adding Hardhat tests first
- **Preserve backward-compat exports** when refactoring existing files
- **BaFin/MiFID II disclaimers** must wrap any AI-generated financial output
- **No plaintext secrets** in code or logs — use the api-key-vault pattern
