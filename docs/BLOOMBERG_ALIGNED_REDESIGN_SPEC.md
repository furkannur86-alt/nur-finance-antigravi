# NUR Finance — Bloomberg-Aligned Redesign & Feature Taxonomy (Gemini handoff spec)

> **For:** Gemini (implementer). **From:** planning session. **Type:** design + information-architecture spec — not code.
> **Companion docs:** `docs/TERMINAL_MASTER_UPGRADE_PLAN.md` (overall roadmap), and the PHASE 0 policy purge (deletes the forbidden residue this redesign also removes).

---

## 0. Why this exists

Our target users already run **Bloomberg Terminal / Refinitiv Eikon** every day. Two problems today:

1. **Our look is alien to them.** The current UI is a **teal/purple sci-fi cockpit**: a starfield canvas, a scrolling "number-stream" waterfall, a "metallic hull" window frame with corner bolts and glass-reflection streaks, scanlines, a vignette "porthole", a crosshair reticle, `cyberSound` sci-fi audio, and an `EagleCrest` vanity logo. A portfolio manager opening this does not see a professional terminal.
2. **It violates our own content policy.** `CLAUDE.md` bans "starship cockpits, warp drives, space bridges" and "space/galactic/orbital/sci-fi content of any kind." The cockpit chrome is exactly that.

**Key insight:** making the product look Bloomberg-grade and making it policy-compliant are the **same task** — both require removing the cockpit layer and replacing it with a dense, professional, keyboard-driven terminal aesthetic.

**Objective:** maximize *familiarity* (low switching friction for Bloomberg/Reuters users) while keeping a **legally distinct NUR identity** (no trademark / trade-dress / copyright exposure, no consumer confusion). Then define how our *unique* features (things Bloomberg does not have) should be presented and categorized **as Bloomberg would categorize them**, so they feel native rather than bolted on.

**Brand decision (locked):** **dual-color identity** —
- **Amber/gold** = the *data* layer (command line, section headers, active state, key figures). Amber-phosphor terminals predate Bloomberg (1970s CRTs) and the convention is not protectable.
- **A separate, distinct NUR brand color** = *identity only* (logo/wordmark, splash, marketing chrome). This keeps the brand unmistakably NUR's, not a Bloomberg look-alike.

---

## 1. The "feel" to hit (design principles)

The Bloomberg/Reuters feel comes from **functional conventions**, not decoration:

- **Flat, near-black** background. Zero glow / bloom / backdrop-blur. Information **density over whitespace**.
- **Monospace, tabular numerics.** Tight rows (~20–22px), font-size ~11–12px, right-aligned numbers, fixed decimals, thousands separators, `font-variant-numeric: tabular-nums` globally.
- **Near-monochrome palette.** One warm amber accent for emphasis, white→gray text tiers, and **only red/green for price direction**. No rainbow of per-feature colors.
- **Keyboard-first.** A persistent command line with function mnemonics; the mouse is optional.
- **Flat panels.** Each panel is a rectangle with a thin header bar (`title · status · data-mode`), 1px hairline borders, no rounded glass cards, no drop shadows.
- **Instant.** No animation theater — no scanlines, no starfield, no bounce easing. Transitions are quick and utilitarian.

---

## 2. Token & chrome changes

Everything funnels through the existing design-token layer (`--ag-*` custom properties in `src/app/globals.css`). Components already read these tokens, so the re-skin is **mostly token edits + deleting the cockpit CSS**, not a component-by-component rewrite.

### 2a. Remove the sci-fi cockpit layer
In `src/app/globals.css`, delete the `cockpit-*` blocks:
- `cockpit-starfield-canvas`, `cockpit-number-stream`
- `cockpit-window-frame` + `cockpit-bolt*` + `cockpit-glass-streak*` + `cockpit-edge-*`
- `cockpit-crosshair-*`, `cockpit-scanlines` (+ `@keyframes scanlines-scroll`)
- `cockpit-vignette`, `cockpit-telem-*`, `cockpit-controls*`
- `cockpit-app-root::before` radial glows

In `src/app/page.tsx`: remove the `cockpit-app-root` wrapper class and any starfield / number-stream / window-frame mounts.

Also:
- Remove `cyberSound` (`src/lib/audio/sound-synth.ts`) usage from `TopBar.tsx` and anywhere else — no sci-fi sound effects.
- Replace `EagleCrest` (`src/components/ui/EagleCrest.tsx`) with a clean **NUR wordmark/monogram** rendered in `--ag-brand`.

### 2b. New palette (dual identity) — redefine `:root` in `globals.css`
Representative targets (final hex values are NUR's own; the amber must **not** be Bloomberg's exact brand orange):

| Token | Role | Direction |
|---|---|---|
| `--ag-bg` | app background | flat near-black (~`#0a0b0d`) |
| `--ag-surface` / `--ag-surface2` | panel / nested surface | one / two steps up from bg |
| `--ag-border` | hairline borders | low-contrast gray, 1px |
| `--ag-accent` | **amber data layer** (command line, headers, active, focus, key figures) | NUR amber/gold — own tone, not Bloomberg orange |
| `--ag-brand` *(new)* | **NUR identity only** (logo, splash, marketing) | distinct brand hue, kept off the data layer |
| `--ag-text` / `--ag-muted` | text tiers | near-white / mid-gray |
| `--ag-success` / `--ag-danger` | **direction only** | green up / red down |

Retire `--ag-accent2` (purple) and the per-view rainbow `color` values in `TopBar.tsx` `VIEW_LABELS` and `src/panels/registry.ts` → collapse to {amber accent, neutrals, red/green}. Remove all `text-shadow` / `box-shadow` / glow from base chrome.

### 2c. Typography & density
Keep **Geist Sans** (UI) + **Geist Mono** (data) — already wired in `src/app/layout.tsx`. Enable `tabular-nums` globally. Headers: uppercase, small, letter-spaced (reuse the existing `statusLabel` convention from the registry).

---

## 3. The command system (Bloomberg's signature, done legally)

The single biggest "Bloomberg feel" lever is a **persistent command line** at the top of the terminal, always focusable.

- Build it on the existing command registry (`src/components/layout/CommandPalette.tsx`) + the panel registry (`src/panels/registry.ts`) — one shared source of truth.
- **Grammar:** `[SYMBOL] [FUNCTION]` then Enter — e.g. `AAPL DES`, `SPX GP`, `EUR FX`. Add autocomplete + function discovery (a "what can I type?" list).
- Each function maps to a panel + optional symbol context.

**Legal nuance (must-follow):** use plain **Enter / "RUN"** and a **NUR mnemonic set**. Do **not** reproduce the yellow Bloomberg "GO" key, the Bloomberg keyboard's colored key legends, or Bloomberg feature trademarks (`<GO>`, Launchpad, Instant Bloomberg/IB, MSG, BQL) as our own labels.

---

## 4. Legal-safety guardrails — what we deliberately do NOT replicate

> This is design guidance, **not legal advice** — have IP counsel review before launch. Principle: copy only *functional conventions* shared across every terminal (industry heritage); never Bloomberg's *brand-identifying* elements; never create consumer confusion / passing-off.

**Avoid (do not ship any of these):**
- The Bloomberg **name, wordmark, or logo** anywhere in the product.
- Bloomberg **trademarks used as our feature names**: "Bloomberg Terminal", "Launchpad", "Bloomberg Anywhere", "Instant Bloomberg"/"IB", "BQL".
- Bloomberg's **exact brand orange** as our identity color.
- The **yellow Bloomberg keyboard** keys / key legends / the literal `<GO>` key.
- **Verbatim copies** of their screen layouts, icons, or help text.
- Any **"compatible with Bloomberg"** claim that implies endorsement or origin.

**Do (keeps us safe and distinct):**
- A distinct NUR name, wordmark, `--ag-brand` color, and our **own mnemonic vocabulary**.
- Only **non-protectable conventions**: dark dense tables, monospace numerics, red/green direction, a keyboard-first command line, 4-pane tiling, category menus.
- A **visible NUR identity on every surface** so the product is never mistaken for Bloomberg.

---

## 5. Feature taxonomy — "how Bloomberg would categorize our unique features"

Bloomberg's information architecture = **(1) a short mnemonic to launch, (2) an asset-class / category menu it lives under, (3) reachable from a menu tree.** Our *unique* features (things Bloomberg does not have) should adopt that same shape. Each gets a **NUR-own mnemonic** (distinct from Bloomberg's) and the Bloomberg-style category it would naturally slot into:

| NUR feature (panel id) | NUR mnemonic | Bloomberg-style category it slots into |
|---|---|---|
| 3D geopolitical globe (`geopolitics`) | `GLOBE` / `GEOV` | Country & Geopolitical → Risk Visualization |
| Geopolitical / Political risk (`geopolitical-risk`, `political-risk`) | `GPR` / `POLR` | Country & Geopolitical → Risk |
| Cyber / Nuclear / Military risk (`cyber-risk`, `nuclear-risk`, `military-risk`) | `CYBR` / `NUKE` / `MILR` | Country & Geopolitical → Tail-Risk Monitors |
| AI Quant Copilot (`quant-copilot`) | `QAI` | Analytics → Quant / Strategy |
| Quant Models (`ai-tools`) | `QMOD` | Analytics → Quant |
| AI briefings / broadcast (`broadcast-studio`, `live-tv`, `media`, `news`) | `NTV` / `BRIEF` | News & Media → Live / Video |
| Financial social sentiment (`professional-social`, influencer/sentiment) | `SOC` / `FINT` | News & Social → Social Analytics |
| Education / encyclopedia (`nur-education`, `encyclopedia`) | `EDU` / `WIKI` | Help & Reference |
| Resource intelligence (`resource-intelligence`) | `RES` | Commodities → Natural Resources |
| WISH framework (`wish-framework`) | `WISH` | Analytics → Strategy Framework |
| Professional AI Hub (`professional-ai`) | `PAI` | Analytics → AI Tools |

**Pattern to complete for every panel:** asset-class first, then function-type; each with a short NUR mnemonic; each reachable from **both** the command line and a category menu — all driven by one registry.

> Note: panels that duplicate Bloomberg *staples* (quotes, charts, fundamentals, options, economic data) keep conventional descriptive mnemonics; this table is specifically for the features Bloomberg lacks, so they inherit a familiar launch pattern instead of living in a separate "extras" ghetto.

---

## 6. Navigation information architecture

Reorganize the top navigation into Bloomberg-style **category menus** aligned to the frozen `GROUP_ORDER` (`CORE, MARKETS, TRADING, ANALYSIS, RISK, MEDIA, SOCIAL`) plus sub-groups:

- **Markets · Trading · Analysis · Risk · News & Media · Social · Help.**
- The **persistent command line is primary**; category menus are the discoverable fallback.
- Both read the **same registry** (`src/panels/registry.ts`), which should gain `mnemonic` and `subGroup` fields so a panel appears once and surfaces everywhere consistently.
- This also fixes today's unusable `ANALYSIS` menu (it currently holds ~100 of ~169 panels) by distributing panels into sub-groups.

---

## 7. Files this touches (implementation map for Gemini)

| File | Change |
|---|---|
| `src/app/globals.css` | Redefine `:root` tokens (+ new `--ag-brand`); delete all `cockpit-*` CSS. **Primary file.** |
| `src/app/page.tsx` | Remove `cockpit-app-root` wrapper + cockpit mounts. |
| `src/components/layout/TopBar.tsx` | De-rainbow `VIEW_LABELS`; NUR wordmark; drop `cyberSound`. |
| `src/components/layout/CommandPalette.tsx` + new command-line component | Mnemonic grammar + persistent command bar. |
| `src/panels/registry.ts` | Normalize per-panel `color`; add `mnemonic` + `subGroup`. |
| `src/components/ui/EagleCrest.tsx` | Replace with NUR wordmark. |
| `src/components/layout/ModuleLauncher.tsx`, `Sidebar.tsx` | Render category → sub-group menus. |
| Any component with hardcoded hex / cockpit classes / `cyberSound` | Migrate to tokens. |

---

## 8. Acceptance checks

1. **Visual:** no starfield / scanlines / glow / bolts / vignette anywhere; flat black background; a single amber data accent; the distinct NUR brand color only on identity chrome; red/green used **only** for price direction; dense monospace tables with `tabular-nums`.
2. **Command line:** typing `AAPL DES` opens the description panel; mnemonics resolve; menus mirror the registry exactly.
3. **Legal grep:** the built UI contains no "Bloomberg", `<GO>`, "Launchpad", "IB", eagle-crest asset, or Bloomberg-orange hex; a NUR wordmark is present on every surface.
4. **Build:** `npx tsc --noEmit`, `npm run lint`, `npm run build` all pass.
5. **Screenshot:** a Playwright capture at `deviceScaleFactor: 2` reads as a professional trading terminal — not a cockpit.
