# NUR Finance AntiGravi — Master Index

> Single source of truth. Updated: 2026-12-01

## Repo Stats

| Metric | Value |
|---|---|
| Framework | Next.js 16.3.3 + React 19 + Tailwind 4 |
| Panels | ~170 (registry.ts, 1075 lines) |
| Components | 33 dirs, 213 .tsx files |
| API Routes | 23 endpoints |
| Groups | CORE(10) MARKETS(17) TRADING(12) ANALYSIS(103) RISK(11) MEDIA(10) SOCIAL(6) |
| State | Zustand (useIDEStore) |
| DB | Supabase PostgreSQL |
| Market Data | EODHD API |
| Media Engine | core_engine/ (Python TTS + broadcast + portrait) |
| Deploy | Vercel (ce8c307) |

## File Map

```
src/
├── app/           # Next.js routes + 23 API endpoints
├── components/    # 33 component directories, 213 TSX files
├── panels/        # registry.ts — panel definitions + lazy loading
├── stores/        # useIDEStore.ts — Zustand global state
├── types/         # index.ts — all TypeScript types
├── lib/           # Business logic (market/, db/, data/, financial/, strategies/)
└── hooks/         # (empty)
core_engine/       # Python media pipeline (TTS, broadcast, portrait)
public/            # Static assets (characters, videos, broadcasts)
supabase/          # DB schemas
.claude/skills/    # 4 project skills (godmode, L99, OODA, ARTIFACTS)
```

## Panel Groups (GROUP_ORDER)

`["CORE", "MARKETS", "TRADING", "ANALYSIS", "RISK", "MEDIA", "SOCIAL"]`

Removed groups (per CLAUDE.md): ~~GALACTIC~~, ~~SOVEREIGN~~

## Terminal Tiers

| Tier | Price | Target |
|---|---|---|
| Retail | Free / €29-49/mo | Individual traders, students |
| Professional | €199/mo | Pro traders, analysts |
| Institutional | €999+/mo | Banks, funds, gov agencies |

## Key Documents

| File | Purpose | Status |
|---|---|---|
| CLAUDE.md | Project rules, content policy | Active |
| AGENTS.md | Next.js agent instructions | Active |
| PROJECT_AUDIT.md | Architecture report | Current |
| 00_INDEX.md | This file — master index | Active |
| AJANLAR.md | Agent task assignments | Active |
| docs/HEYGEN_VIDEO_GUIDE.md | Media production guide | Reference |

## CI/CD

- `.github/workflows/ci.yml` — Lint + Build + Test
- Deploy target: Vercel
- Last green: ce8c307

## Cross-Project References

| Project | Repo | Status |
|---|---|---|
| NUR Finance (this) | nur-finance-antigravi | Active |
| Samsunspor/MedPrak | (local only) | Separate sessions |
| Doktora tezi | (not in repo) | Pending — topic TBD |
