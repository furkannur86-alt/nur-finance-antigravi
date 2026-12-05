# NUR Finance — Top-Chrome Compaction Spec (Gemini handoff)

> **For:** Gemini (implementer). **Type:** file-level redesign handoff — build this.
> **Problem reported by the user (with screenshot):** the stacked top toolbars cover ~¼ of the screen, their purpose is unclear, it doesn't read like Bloomberg, and it must be simpler, more user-friendly, and more compact.
> **Grounded on** the live `gemini/sovereign-2026-live` branch (HEAD `7423acd`). **Aligns with** the approved `docs/BLOOMBERG_ALIGNED_REDESIGN_SPEC.md` (PART A §3 command line, §6 nav IA).
> **Brand note (user decision, carried):** keep the Crimson–Obsidian–White eagle identity; `<GO>` → `RUN ↵` is already done. This spec does **not** touch the logo.

---

## 1. What's actually on screen today (measured from the real code)

Before any content (the chart) appears, **five full-width bars** stack up:

| # | Bar | Component | Height |
|---|---|---|---|
| 1 | Logo · link-dots · symbol · **command line** · workspace switcher · SHARE/FOCUS/Audio/Layouts/lang/tools/user | `TopBar.tsx` (`<header class="h-10">`) | ~40px |
| 2 | 6 category buttons + "Quick Switch ⌘K" + "60 FPS STREAMING" | `WorkspaceNavigation.tsx` (`h-7`) | ~28px |
| 3 | Active category's sub-views (`TRADING >` Candlestick · Options · Order Bridge · Vol · Portfolio · Backtester) | `WorkspaceNavigation.tsx` (`h-6`) | ~24px |
| 4 | Panel header: symbol · **dev text** · timeframes · CANDLE/LINE/AREA · EMA/RSI/BB/VWAP/VOL · FLOAT · DUAL | `ChartsPanel.tsx` (`py-2.5`) | ~40px |
| 5 | **Duplicate** amber symbol-search bar (`Sembol ara…` + RUN + ALL/EQUITIES/FOREX/…) | `ChartsPanel.tsx` (`py-2`) | ~36px |

**Total ≈ 168px** before the chart — on an ~800px laptop viewport that's ~21%, matching the "quarter of the screen" complaint.

## 2. Root causes (why it feels bloated and un-Bloomberg)

1. **Three overlapping navigation tiers.** `TopBar` renders a 3-way workspace switcher (`CANONICAL_WORKSPACES`: Markets / Risk & Intel / Execution) **and** `WorkspaceNavigation` renders 6 categories **and** a persistent sub-view row. "Markets", "Options", "Charts", "Portfolio" appear in two of these at once. Bloomberg has **one** command line + function mnemonics, not three menu tiers.
2. **The command line — the single biggest "Bloomberg feel" lever (PART A §3) — is squeezed** into a narrow slot in `TopBar` between the logo cluster and 8 buttons, instead of being the dominant element.
3. **Always-on sub-view row.** Bar 3 is shown permanently even though it's just the active category's children — classic menu content that belongs in a dropdown, not persistent chrome.
4. **Panel-level duplication.** `ChartsPanel` has its own symbol-search bar (bar 5) that duplicates the global symbol selector + command line in `TopBar`.
5. **Credibility leaks.** Institutional buyers see internal dev strings: `CANVAS2D • YAHOO-CHART-V8`, `TradingView Lightweight-Charts Canvas2D (60fps • Zero Math.random)`, `CANVAS2D • SYNCING`. These must not ship.
6. **Policy residue.** Both nav components call `cyberSound.playClick()` — the forbidden sci-fi audio (CLAUDE.md / PART A §2a).

## 3. Target — two global lines + one thin panel header

| Line | Content | Target height |
|---|---|---|
| **G1 — Command bar** | compact monogram · link-group dots · active symbol · **the command line as the dominant, widest element** · right: alerts bell · user/tier | ~36px |
| **G2 — Context menu bar** | the 6 categories as **dropdown menus** (click/hover → sub-views in a menu). No persistent sub-view row. | ~28px |
| **P — Panel header** (all panels) | symbol · price/Δ · minimal controls; heavy controls collapse behind one `▾` menu | ~32px |

**Total ≈ 96px** (down from ~168px, **~43% less**); the chart/data area gains ~70px. Command line becomes primary; nav collapses from 3 tiers to 1 menu bar + the command palette (⌘K).

## 4. Concrete changes per file

### `src/components/layout/TopBar.tsx`
- **Remove the in-TopBar workspace switcher** (`CANONICAL_WORKSPACES` buttons — Markets/Risk/Execution). It duplicates G2. Delete the import/usage; `CANONICAL_WORKSPACES`/`getWorkspaceForView` can stay exported for other callers but are no longer rendered here.
- **Make the command line the dominant element**: give it `flex-1` max width; keep its placeholder + `RUN ↵`. Everything else shrinks around it.
- **Demote secondary actions into an overflow + the palette**: move `SHARE`, `FOCUS`, `Audio Briefing`, `Layouts ▾`, language, and the tools menu into the existing `•••` overflow menu (and keep them reachable via ⌘K command mnemonics). Keep inline only: monogram, link-dots, symbol, command line, alerts bell, user/tier.
- **Remove `cyberSound`** import + all `playClick()` calls; replace with silent handlers (or a single optional, off-by-default UI tick later).
- Fold the `⌘K` hint into the command-line placeholder (e.g. `… · ⌘K`), so the "Quick Switch" decoration in G2 can go.

### `src/components/layout/WorkspaceNavigation.tsx`
- **Collapse the two bars (`h-7` + `h-6`) into one `~h-7` menu bar.** Render the 6 categories as buttons that **open a dropdown** of their sub-views on click (and hover on desktop), instead of the always-on sub-view row. Selecting a sub-view sets `activeView` and closes the menu.
- **Delete the persistent "Sub-Views Level Bar"** block entirely (the second `<div className="h-6 …">`).
- **Remove** the "60 FPS STREAMING" pill and "Quick Switch ⌘K" text (noise; the ⌘K hint now lives in the command line).
- **Trim each sub-view item** to icon + label + the `hotkeyTag` mnemonic; drop the `[F8]`-style duplicate shortcut chip inside the menu (shortcuts still work; show them right-aligned/muted if kept).
- **Remove `cyberSound`** usage.
- Keep the data model (`BLOOMBERG_NAV_GROUPS`) as-is — only the rendering changes.

### `src/components/dashboard/ChartsPanel.tsx`
- **Delete the duplicate amber symbol-search bar** (the `px-4 py-2 bg-amber-950/70 …` block with `Sembol ara…` + category chips). Symbol changes go through the global command line / symbol selector; if an in-panel quick-switch is wanted, make it a small inline `▾` on the symbol, not a full bar.
- **Collapse the chart header to one thin line (`py-1.5`)**: symbol · price/Δ · timeframe group · a single **`Studies ▾`** dropdown that holds CANDLE/LINE/AREA + EMA/RSI/BB/VWAP/VOL (instead of ~8 always-on buttons). Keep `FLOAT`/`DUAL` as small icons in an overflow.
- **Remove the dev/debug strings**: `CANVAS2D • …`, `TradingView Lightweight-Charts Canvas2D (60fps • Zero Math.random)`, `CANVAS2D • SYNCING`. If a data-source/latency indicator is wanted, put a tiny neutral `● live · Yahoo` dot in the **StatusBar**, not the panel header.

### Generalize (consistency)
- Factor the thin panel header into a shared `PanelHeader` (symbol/title · right-aligned `▾` actions) so every panel — not just charts — uses the same ~32px header. This is what makes the whole terminal read as one dense system (PART A §1).

## 5. Behavior, tokens, responsiveness
- Heights above are targets; keep the amber **data** accent, 1px hairline borders, **no glow/backdrop-blur theater** (PART A §2). `tabular-nums` on all numerics.
- Responsive: below `lg`, category labels collapse to icons; secondary actions are already in `•••`. The command line never collapses — it is the primary control.
- Accessibility: category menus are keyboard-navigable (arrow/Enter/Esc), `aria-expanded`, focus ring in amber.

## 6. Acceptance criteria
- Measured top chrome (G1+G2) ≤ ~64px; the first panel's content starts within ~100px of the viewport top at 1366×768.
- Exactly **one** navigation menu bar (G2) + the command palette; the `TopBar` workspace switcher and the persistent sub-view row are gone.
- The command line is the widest element on G1.
- No `CANVAS2D`/`YAHOO-CHART`/`Math.random`/`Lightweight-Charts` dev text anywhere in visible chrome.
- No `cyberSound`/`playClick` calls remain in `TopBar.tsx` or `WorkspaceNavigation.tsx`.
- `ChartsPanel` has a single thin header; the duplicate amber search bar is removed.
- `tsc --noEmit`, lint, `next build`, and the Vitest suite stay green.
- A Playwright screenshot (deviceScaleFactor 2, 1366×768) shows a dense, professional header that reads as a terminal, not a stack of toolbars.

## 7. Files to touch
- `src/components/layout/TopBar.tsx` — demote actions, elevate command line, drop workspace switcher, remove cyberSound.
- `src/components/layout/WorkspaceNavigation.tsx` — two bars → one dropdown menu bar, remove decoration + cyberSound.
- `src/components/dashboard/ChartsPanel.tsx` — thin header, `Studies ▾`, remove dev text + duplicate search bar.
- *(new, optional but recommended)* `src/components/layout/PanelHeader.tsx` — shared thin header for all panels.
- `src/components/layout/StatusBar.tsx` — optional home for the live-feed indicator moved out of the chart header.

## 8. Build order
1. `WorkspaceNavigation.tsx`: collapse to one dropdown menu bar (biggest visible win, removes 24px + the triple-nav confusion).
2. `TopBar.tsx`: elevate command line, move actions to `•••`, drop the duplicate workspace switcher.
3. `ChartsPanel.tsx`: thin header + `Studies ▾`, remove dev text + duplicate search bar.
4. Extract `PanelHeader` and roll it across panels.
5. Screenshot-verify the before/after height and commit.
