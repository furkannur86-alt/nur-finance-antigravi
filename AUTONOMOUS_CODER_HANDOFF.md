# Autonomous Coder Handoff — NUR Finance

When Claude Code quota is exhausted, use this playbook to continue development
with local/free AI coding agents. The goal: 24/7 coding never stops.

## Stack

| Tool       | Purpose                    | Command             |
|------------|----------------------------|----------------------|
| Ollama     | Local LLM runtime          | `ollama serve`       |
| Qwen 2.5 Coder 7B | Code generation model | `ollama pull qwen2.5-coder:7b` |
| Aider      | Git-aware AI pair programmer | `aider --model ollama_chat/qwen2.5-coder:7b` |
| OpenCode   | Terminal AI coding agent    | `opencode`           |

## Setup (one-time)

```powershell
# 1. Start Ollama (runs as service after install)
ollama serve

# 2. Pull the coding model (~4.7 GB)
ollama pull qwen2.5-coder:7b

# 3. Verify
ollama list   # should show qwen2.5-coder:7b

# 4. Launch Aider with local model
cd "C:\Users\Windows 11\Desktop\nur-finance-antigravi"
aider --model ollama_chat/qwen2.5-coder:7b --no-auto-commits
```

## What to Feed the Agents

Point them at these files in order:

1. **ROADMAP.md** — master todo with `[ ]` items = remaining work
2. **README.md** — architecture overview, 3 routes, 33 panels
3. **src/lib/** — existing utilities (api-key-vault, disclaimers, sec.ts, broker-gateway, metrics)
4. **contracts/NurCoin.sol** — ERC-20 token (read-only reference, don't modify without Hardhat tests)

## Priority Tasks for Local Agents

### Batch A — API Routes (no external keys needed)
```
/ask Create src/app/api/quant/ingest/route.ts — POST endpoint that accepts
{symbols: string[], startDate, endDate} and returns a job ID. Use the
pattern from src/app/api/quant/sec-facts/route.ts as reference.

/ask Create src/app/api/quant/iasam-signals/route.ts — GET endpoint that
returns macro regime classification (RISK_ON / RISK_OFF / NEUTRAL) based
on yield curve slope, VIX level, and credit spreads. Pure computation,
no external API calls needed for the skeleton.

/ask Create src/app/api/quant/backtest/route.ts — POST endpoint accepting
{strategy, symbols, startDate, endDate, initialCapital}. Import metrics
from src/lib/quant/metrics.ts (sharpe, sortino, maxDrawdown, calmar, alpha, beta).
Return equity curve + stats JSON.
```

### Batch B — Claude Hooks & Subagent Configs
```
/ask Create .claude/hooks/protect-env.cjs — PreToolUse hook that blocks
any Write/Edit to .env or .env.local files. Console.log a warning and
exit(1) if the target file matches /.env/.

/ask Create .claude/hooks/tsc-check.cjs — PostToolUse hook that runs
"npx tsc --noEmit" after any Write/Edit to .ts/.tsx files. Exit(1) if
tsc reports errors.
```

### Batch C — TTS & Media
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
