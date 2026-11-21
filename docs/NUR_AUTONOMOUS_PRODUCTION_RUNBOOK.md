# NUR Finance — 24/7 Autonomous Production Runbook & Remote Command Guide

**Document Version:** 3.0.0-PROD
**Classification:** Institutional Quantitative Sovereign Terminal & Media Network
**Security & Compliance:** EU AI Act Art. 50 Synthetic Media Disclosure | BaFin §32 KWG Regulatory Non-Advisory Safe Harbor | C2PA 2.1 Ed25519 Cryptographic Provenance Manifest
**Target Environment:** Windows 11 Dev Environment + Next.js Server (`0.0.0.0:3000`) + Autonomous Swarm Daemon

---

## 1. Executive Operational Overview

This runbook provides the definitive operational blueprint for running the NUR Finance Sovereign Terminal and Media Broadcasting Engine 24/7 in **Full Autonomous Mode**.

When operating unattended:

- The Next.js web application serves live streams, forensic quantitative models, and terminal workstations on all network interfaces (`0.0.0.0:3000`).
- The **Video Production Orchestrator** automates script generation (with Section 3 G29 Digital Twin shock injection), 8-language spoken-word text normalization, HeyGen Pro 1500 avatar generation, ElevenLabs Creator dubbing, and multi-platform publishing.
- The **Streaming Avatar WebRTC API** (`/api/ai/heygen/stream`) handles interactive low-latency video broadcast sessions.
- Fail-safe offline fallbacks ensure all systems remain 100% operational with deterministic mock outputs when API keys are not supplied.

---

## 2. Remote Mobile Access Configuration (Claude Code & Cell Phone)

You can monitor and control the NUR Finance Terminal directly from your mobile smartphone (iOS Safari or Android Chrome) while away from the office.

### Access Methods

| Connection Type   | Target IP / Host     | Mobile URL                       | Best Use Case                             |
| :---------------- | :------------------- | :------------------------------- | :---------------------------------------- |
| **Local Wi-Fi**   | `192.168.1.22:3000`  | `http://192.168.1.22:3000/tv`    | Within home / office Wi-Fi network        |
| **Tailscale VPN** | `100.106.11.21:3000` | `http://100.106.11.21:3000/tv`   | Worldwide mobile cellular (5G/LTE) access |
| **Local Host**    | `localhost:3000`     | `http://localhost:3000/terminal` | Local workstation browsing                |

### Mobile Remote Endpoints

1. **Live 16:9 Broadcast Studio View:**
   `http://100.106.11.21:3000/tv` (or `http://192.168.1.22:3000/tv`)
   - 24/7 live visual broadcast studio with 17 global bureaus.
   - Ambient Lo-Fi soundtrack + dynamic sonar break-in alarm.
   - Live BIST, S&P 500, DAX 40, Nikkei, and Brent tickers.
   - Permanent EU AI Act Art. 50 disclosure & BaFin §32 KWG disclaimer strip.

2. **Modular Drag-and-Drop Terminal:**
   `http://100.106.11.21:3000/terminal`
   - Interactive financial charts, order flow heatmaps, and forensic models.
   - Floating Picture-in-Picture TV widget (`FloatingPiPTV`) with one-click voice briefing.
   - ModPanel workspace presets: `Trading`, `Research`, `Media TV`, `War-Room`.

3. **Media Studio Control Console:**
   - Accessible via Terminal panel navigation -> `MEDIA STUDIO`.
   - Live HeyGen 1500 & ElevenLabs Creator credit burn gauges.
   - One-click trigger for 45-second multi-language broadcast rendering.

---

## 3. Character Network Single Source of Truth (SSOT)

> [!IMPORTANT]
> **Identity Rule:** **Umay Nur** is the **SOLE** global face and Chief Anchor of the NUR Finance Network (`@NURUmayNur`).
> Any legacy references to "Umay Gül" have been permanently removed and replaced by **Defne Aras** (Regional Moderator, Istanbul Maslak).

### Anchor Roster Matrix

| Anchor ID           | Anchor Name           | Role & Channel                                | Signature Style & Dress Code                                                                | Studio Location                  |
| :------------------ | :-------------------- | :-------------------------------------------- | :------------------------------------------------------------------------------------------ | :------------------------------- |
| `umay-nur`          | **Umay Nur**          | Chief Lead Anchor (`@NURUmayNur`)             | Cream bespoke tailored suit, emerald green accents (`#00C853`), Swiss yellow-gold timepiece | New York Global HQ (Wall St)     |
| `victoria-ashworth` | **Victoria Ashworth** | Trading Desk Core (Global Macro)              | Midnight navy high-neck structured suit, classic English pearl earrings                     | London LSE Desk (Paternoster Sq) |
| `nadia-haddad`      | **Nadia Haddad**      | Trading Desk Core (Energy & Sovereign Wealth) | Desert sand structured pantsuit, geometric gold jewelry                                     | Dubai DIFC & Riyadh KAFD         |
| `elena-richter`     | **Elena Richter**     | Trading Desk Core (Eurozone & Fixed Income)   | Charcoal grey bespoke blazer, minimalist titanium glasses                                   | Frankfurt XETRA & ECB Desk       |
| `serena-blake`      | **Serena Blake**      | Trading Desk Core (Wall St Equities & Fed)    | Deep plum tailored suit, silver chronograph                                                 | New York Wall Street Desk        |
| `defne-aras`        | **Defne Aras**        | Regional Moderator (Borsa Istanbul & TCMB)    | Burgundy tailored suit, emerald green earrings, warm auburn hair                            | Istanbul Maslak Hub              |
| `misaki-tanaka`     | **Misaki Tanaka**     | Regional Moderator (TSE & BOJ)                | Slate blue kimono-collar modern jacket                                                      | Tokyo Kabutocho Desk             |
| `mingyu-li`         | **Mingyu Li**         | Regional Moderator (CSI 300 & PBOC)           | Imperial crimson trim dark blazer                                                           | Shanghai Lujiazui Bureau         |
| `ananya-sharma`     | **Ananya Sharma**     | Regional Moderator (Nifty 50 & RBI)           | Royal peacock teal structured blazer                                                        | Mumbai Dalal Street Bureau       |
| `eloise-dupont`     | **Éloïse Dupont**     | Regional Moderator (CAC 40 & Luxury)          | Haute couture champagne silk lapel blazer                                                   | Paris Palais Brongniart          |
| `lucia-fernandez`   | **Lucia Fernandez**   | Regional Moderator (IBEX 35 & LatAm)          | Warm terracotta tailored suit                                                               | Madrid BME & LatAm Desk          |
| `rania-al-sayed`    | **Rania Al-Sayed**    | Regional Moderator (Tadawul & Gulf)           | High-neck emerald blazer                                                                    | Riyadh KAFD Bureau               |
| `maya-rivera`       | **Maya Rivera**       | Regional Moderator (Commodities & Tech)       | Copper structured blazer                                                                    | Chicago CME Bureau               |

---

## 4. Video Production & Dubbing Pipeline

The video orchestrator executes in 6 fully automated phases:

```
[1. Event / Trigger] ──> [2. Script Synthesis & DT Shock] ──> [3. Number Spoken Word Normalization]
                                                                          │
[6. C2PA 2.1 Manifest] <── [5. Multi-Platform Export] <── [4. HeyGen + ElevenLabs Parallel Dub]
```

1. **Trigger:** Automated cron cycle (06:00 UTC) or War-Room event trigger (`FEF >= 75`).
2. **Script Synthesis:** 45-second 4-part structure (Hook -> Hard Facts -> Section 3 G29 Digital Twin Shock -> Outro).
3. **Number-to-Spoken Normalization:** Automatically converts numeric data to phonetic speech for all 8 broadcast languages (e.g., Turkish `BIST %1.4` -> `yüzde bir nokta dört`).
4. **HeyGen & ElevenLabs Rendering:** Generates 1080p master video and synthesizes lip-synced audio across 8 target languages.
5. **Multi-Platform Packages:** Builds metadata manifests for YouTube, X, LinkedIn, and Telegram.
6. **C2PA 2.1 Provenance:** Stamps every video with an Ed25519 cryptographic authenticity manifest verifying synthetic origin.

---

## 5. Active Daemon Health & Maintenance

The system is equipped with background daemons running independently:

- **Next.js Server (`0.0.0.0:3000`):** Serves the full web application and all API endpoints.
- **Autonomous Swarm Daemon (`.swarm/orchestrator.mjs`):** Monitors tasks in `.swarm/tasks` and manages automated workflows.

### Git Synchronization Commands

All commits are continuously maintained on the primary feature branch:

```bash
# Check current commit log
git log -n 5 --oneline

# Push pending commits to GitHub remote
git push origin claude/ide-project-completion-wlgbbk
```

When tracking from mobile via Claude Code, simply run:

```bash
git pull origin claude/ide-project-completion-wlgbbk
```

This ensures your mobile environment and workstation are permanently in lockstep.
