# NUR Finance — Agent Task Assignments

> Orchestration plan for parallel agent work. Updated: 2026-12-01

## Active Agents

### PILOT (This Session — Orchestrator)
- **Role**: Top-level controller, no direct coding
- **Tasks**: Review PRs, assign work, monitor CI, update indexes
- **Rule**: Minimum token spend — delegate everything

### AGENT-A: Frontend Polish
- **Scope**: `src/components/`, `src/panels/registry.ts`
- **Tasks**:
  1. Audit ANALYSIS group (103 panels — many are stubs/duplicates)
  2. Remove any remaining fantasy/Turkish content (per CLAUDE.md)
  3. Ensure all panels lazy-load correctly
  4. Fix react-leaflet TS issues in geopolitics components

### AGENT-B: API & Server
- **Scope**: `src/app/api/`, `src/lib/`
- **Tasks**:
  1. Add ecosystem health endpoint (`/api/ecosystem/status`)
  2. Audit 23 API routes — remove dead ones (verify-invitation, verify-sovereign-key)
  3. Ensure EODHD + FRED + Supabase connections are properly typed
  4. Add rate limiting to public endpoints

### AGENT-C: Media Engine
- **Scope**: `core_engine/`, `public/assets/`, `output/`
- **Tasks**:
  1. Validate TTS pipeline (Piper → Google → edge → espeak fallback)
  2. Test broadcast_composer for 12-channel output
  3. Ensure portrait generation works without HeyGen (proxy blocked)
  4. Clean output/daily_summaries of stale test files

### AGENT-D: CI & Deploy
- **Scope**: `.github/`, `package.json`, `next.config.*`, `vercel.json`
- **Tasks**:
  1. Verify Vercel deployment config matches ce8c307
  2. Add session-start hook for cloud builds
  3. Ensure oxlint is in devDependencies
  4. Fix rolldown/vitest native binding for CI

### AGENT-E: Documentation & Cleanup
- **Scope**: `*.md`, `docs/`, `.claude/`
- **Tasks**:
  1. Keep 00_INDEX.md current after each merge
  2. Archive stale .kilo/ plans (if any)
  3. Ensure CLAUDE.md content policy is enforced across all files
  4. Remove any MD files that duplicate information

## Priority Order

```
P0 (now):  AGENT-D CI fix → AGENT-B ecosystem endpoint → AGENT-A panel audit
P1 (next): AGENT-C media validation → AGENT-E doc cleanup
P2 (later): Cross-project life index, doktora planning
```

## Rules

1. **No new MD files** unless replacing an existing one
2. **No fantasy/space/crypto content** — per CLAUDE.md strict policy
3. **English only** in all .ts/.tsx files
4. **Token budget**: Each agent gets ONE focused task, reports back, moves on
5. **CI must stay green** after every push
