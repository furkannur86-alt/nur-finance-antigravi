# 🛠️ NUR FINANCE — TOOL ARSENAL (MASTER)

**Amaç:** NUR Terminal'i Bloomberg + Reuters düzeyine çıkarırken hem **geliştirme hızını** (Claude Code / Antigravity ile kod yazarken) hem **runtime kabiliyetini** (uygulamanın müşteriye sunduğu özellik) katlayan tüm araçların tek master envanteri.

**Her araç için iki soruya cevap var:**
1. **DEV USE** → NUR Finance'ı yazarken bu araç bana ne verir?
2. **RUNTIME USE** → NUR Finance içinde müşteriye değer olarak nasıl pakatlenir?

---

## 📊 ŞU AN KURULU DURUM (Envanter)

### ✅ Claude Code plugin'leri (yüklü)
| Plugin | Versiyon | Ne verir |
|--------|----------|----------|
| **caveman** | 4.0.1 | Token sıkıştırma (~%60-65 tasarruf) |
| **superpowers** | 7.0.1 | TDD, systematic debugging, subagent orchestration, worktree ops |

### ✅ MCP Server kayıtlı (10 adet)
| MCP | Durum | Transport |
|-----|-------|-----------|
| `memory` | registered, cold start | npx stdio |
| `filesystem` | registered | npx stdio |
| `sequential-thinking` | registered | npx stdio |
| `playwright` | registered | npx stdio |
| `context7` | registered | npx stdio |
| `github` | registered | npx stdio |
| `fetch` | registered | npx stdio |
| `brave-search` | registered | npx stdio |
| `yahoo-finance` | registered | npx stdio |
| `quiver-quant` | HTTP, auth bekliyor | HTTP |

### ✅ claude.ai host'lu MCP'ler (bağlı)
- Claude Docs • Google Drive • Google Calendar • Gmail • Figma • Webflow (auth bekliyor)

### ✅ Diğer araçlar (kurulu)
- OmniRoute (lokal, `localhost:20128`) — 200+ model routing
- Node 24, Python 3.12, Git, Docker ready
- Tailscale (multi-PC mesh)
- Antigravity IDE 1.107.0 + 168 extension
- OBS Studio 33 (yayın)

---

## 🚀 EKLENMESİ GEREKEN (Plugin Marketplace'te hazır)

### Tier 1 — HEMEN kurulması gereken (ücretsiz, NUR Finance'e birebir uyuyor)

#### 1. **`firecrawl`** (Firecrawl Partners)
**Komut:** `/plugin install firecrawl@anthropic-plugin-directory`
- **DEV USE:** Antigravity içinde "scrape bu site" dediğinde Bloomberg, Reuters, SEC EDGAR, KAP, Dune gibi sitelerden otomatik parse eder. 12 skill + skill-gen komutu.
- **RUNTIME USE:** NUR Terminal'in haber/duyuru paneline canlı scrape eklemesi. SEC EDGAR filing izleme, KAP açıklamaları, Bloomberg headline aggregation.

#### 2. **`claude-code-setup`** (Anthropic resmi)
**Komut:** `/plugin install claude-code-setup@anthropic-plugin-directory`
- **DEV USE:** Projeyi tarar → senin iş akışına uygun hook/skill/subagent/MCP önerir. "Hangi tool'u ne zaman kullanmalıyım" sorusuna otomatik cevap.
- **RUNTIME USE:** Yok (sadece dev-time).

#### 3. **`equity-research`** (Anthropic FSI resmi) ⭐
**Komut:** `/plugin install equity-research@anthropic-plugin-directory`
- **DEV USE:** `/catalysts` `/earnings` `/initiate` `/morning-note` `/screen` `/sector` `/thesis` slash komutları. 9 equity research skill.
- **RUNTIME USE:** NUR Terminal'in **Research Panel**'ı için direkt altyapı. "Sabah brifi", "earnings preview", "thesis tracker" paneli — çıktı formatları hazır.

#### 4. **`pyvar-portfolio-analytics`** ⭐
**Komut:** `/plugin install pyvar-portfolio-analytics@anthropic-plugin-directory`
- **DEV USE:** Markowitz / Black-Litterman / risk parity / Sharpe / Sortino / Brinson / FF5 / PCA / HMM / ESG — 50 hazır fonksiyon.
- **RUNTIME USE:** NUR Terminal'in **Portfolio Panel**'ı için core engine. Backtest, optimization, risk breakdown her şey burada.

#### 5. **`posthog`** (PostHog Partners)
**Komut:** `/plugin install posthog@anthropic-plugin-directory`
- **DEV USE:** 100+ skill — analytics, feature flags, A/B deneyler, error tracking, session replay, LLM observability. Kodu commit etmeden önce "hangi feature kullanılıyor" sorusuna cevap verir.
- **RUNTIME USE:** NUR Terminal kullanıcı davranışı izleme, hangi panel çok izleniyor, hangi strateji trader'lar tarafından kopyalanıyor — tamamı tracked.

#### 6. **`42crunch-api-security-testing`** (42Crunch Partners)
**Komut:** `/plugin install 42crunch-api-security-testing@anthropic-plugin-directory`
- **DEV USE:** API endpoint'leri OWASP standartlarına göre audit + scan + remediate. NUR Finance'ın 30+ endpoint'i varken "bir şey açık kalmış mı" check.
- **RUNTIME USE:** NUR Finance B'ye (€100K/yıl) giren kurumsal müşteri için güvenlik sertifikası.

#### 7. **`omniout`** (Stefan Petrovici)
**Komut:** `/plugin install omniout@anthropic-plugin-directory`
- **DEV USE:** LLM çağrılarına retry + backoff + rate limit + fallback mantığı otomatik enjekte eder.
- **RUNTIME USE:** OmniRoute ile birleşince NUR Terminal'de **tek LLM çağrı başarısızlığı** bile UX'i bozmaz — her katman için fallback var.

#### 8. **`claude-code-survival-kit`** ⭐
**Komut:** `/plugin install claude-code-survival-kit@anthropic-plugin-directory`
- **DEV USE:** `/build` (multi-agent pipeline), `/dispatch` (parallel task), `/security-audit`, `/handoff`, `/plan`, `/verify`, `/wait-for` — zaten ihtiyacın olan 10 slash komut.
- **RUNTIME USE:** Yok (dev-time).

#### 9. **`agent-evaluation`**
**Komut:** `/plugin install agent-evaluation@anthropic-plugin-directory`
- **DEV USE:** NUR Finance içinde çalıştırdığın AI ajanları (Research Analyst Agent, Risk Agent, Trade Idea Generator) için regresyon testleri + kabul raporları.
- **RUNTIME USE:** NUR Finance içindeki her AI agent'ın kalitesi ölçülür, kullanıcıya SLA verilebilir.

#### 10. **`impact-analysis`**
**Komut:** `/plugin install impact-analysis@anthropic-plugin-directory`
- **DEV USE:** Herhangi bir dosyayı düzenlemeden önce "bu dosya X yeri kırar" uyarısı. 2600+ dosyalı projede hayat kurtarıcı.
- **RUNTIME USE:** Yok.

---

### Tier 2 — Sosyal medyada bahsedilen ekstra araçlar

Bunları ekstra yüklemen gerekebilir (Claude Code catalog'da yok, dışarıdan gelir):

#### 11. **Perplexity MCP** (web + finans)
**Komut:**
```powershell
claude mcp add-json perplexity '{\"type\":\"stdio\",\"command\":\"npx\",\"args\":[\"-y\",\"server-perplexity-ask\"],\"env\":{\"PERPLEXITY_API_KEY\":\"pplx-...\"}}' --scope user
```
- **DEV USE:** "Bu library bugün çıkan versiyonda nasıl değişti?" — Claude'un training cutoff'unu aşan canlı araştırma.
- **RUNTIME USE:** NUR Terminal **Research** panelinin canlı web araştırma motoru. Finans-tuned Sonar modeli makale özetler.

#### 12. **Claude Mem** (sessionlar arası kalıcı hafıza)
GitHub: `obra/claude-mem` (superpowers ekosistemi)
**Komut:** zaten `superpowers` plugin'ini kurdun, Claude Mem onun içinde geliyor.
- **DEV USE:** Her yeni oturumda projeyi baştan anlatmana gerek kalmaz. `.claude/memory/` altında topic bazlı saklanır.
- **RUNTIME USE:** NUR Terminal kullanıcısının profiline uzun vadeli hafıza — "Pat sektör rotation stratejileri sever, moving average sinyalleri gereksiz".

#### 13. **Headroom** (prompt sıkıştırma)
GitHub bulunamadı — **alternatif: `caveman` (zaten kurulu)** aynı işi yapıyor %60-65 token tasarrufu ile.

#### 14. **OmniRouter / Free LLM API**
GitHub: `cheaper-inference/OmniRoute` (**zaten localhost:20128'de çalışıyor**)
- 600+ model üzerinden routing. Tier 1 bitince otomatik Tier 2'ye düşer.

#### 15. **Strix** (AI app pentesting)
GitHub: `usestrix/strix` veya docker image
- **DEV USE:** NUR Finance'i gerçek saldırgan gibi test eder (SQL injection, auth bypass, SSRF, prompt injection). Vibe-code hatalarını yakalar.
- **RUNTIME USE:** NUR Finance B seviyesi güvenlik taahhüdü.
**Kurulum:**
```bash
docker run --rm -v $(pwd):/code usestrix/strix scan --target /code
```

#### 16. **Reach** (gated platform scraping — LinkedIn, IG, X, Reddit)
Dikkat: ToS riski. Kullanacaksan dikkatli.
**Kurulum:** `reach.sh` CLI veya Node paketi. Araştırırken bulurum.
- **RUNTIME USE:** NUR Terminal **Social Sentiment** paneli — WallStreetBets taraması, FinTwit aggregation.

#### 17. **Hyperframes** (motion graphics in Claude)
- **RUNTIME USE:** NUR Terminal için animated chart intro'ları, TV yayını için sahne geçişleri.

#### 18. **Chrome MCP (Claude in Chrome)**
Zaten `mcp__claude-in-chrome__*` olarak session'ında mevcut (deferred tools).
- **DEV USE:** Antigravity'ye "Supabase dashboard'uma gir ve son 5 user sign-up'ı kontrol et" diyebilmen için.
- **RUNTIME USE:** Yok (dev-time).

#### 19. **Instagram plugin** (opsiyonel — sosyal medya)
**Komut:** `/plugin install instagram@anthropic-plugin-directory`
- **RUNTIME USE:** NUR TV yayın parçalarını otomatik IG Reels olarak yayınlar, yorumları DM'e çevirir.

---

### Tier 3 — Niş ama güçlü (sonra bakabilirsin)

| Plugin | Kullanım alanı |
|--------|----------------|
| `aws-data-analytics` | S3 Tables + Glue + Athena + OpenSearch — NUR Finance veri gölü olursa |
| `pendo-analytics` | Pendo'da müşteri kullanım sağlığı (PostHog alternatifi) |
| `emem` | Ed25519-signed shared agent memory — multi-agent koordinasyonu için |
| `lotlytics` | ABD 895 metro real estate analitiği |
| `kobiton` | Mobile cross-device test |

---

## 🧠 AGENT PATTERN KÜTÜPHANESİ (7 Tür Ajan)

NUR Finance içinde kullanılacak agent'ların referansı:

| # | Tip | NUR Finance'te yeri |
|---|-----|---------------------|
| 1 | **Tool Agent** | MCP üzerinden Gmail/GCal/Supabase otomasyonu (user email, calendar sync) |
| 2 | **Skills Agent** | `equity-research` ile morning-note üretimi — bir kez öğret, her gün tekrar |
| 3 | **Sequential Agent** | Research Agent → Risk Agent → Trade Idea Agent → Approval Agent zinciri |
| 4 | **Parallel Agent** | 4 piyasa (US / EU / ASIA / TR) için simültane analiz, sonucu merge |
| 5 | **Router Agent** | Kullanıcı sorusu "haber mi?/fiyat mı?/portfolio mu?" → doğru agent'a yönlendir |
| 6 | **Human-in-the-loop** | Her gerçek işlem emri → trader onayı → broker API'ye git |
| 7 | **Orchestrator** | NUR Chief-of-Staff Agent — diğer 6 agent'ı zamanlar, görevlendirir, raporlar |

### Implementation stack
- Framework: **LangGraph** veya **CrewAI** (açık kaynak)
- Model: **OmniRoute** (routing) + **Claude Sonnet 5.5** (karmaşık karar) + **DeepSeek V3** (ucuz toplu analiz) + **Perplexity Sonar** (araştırma)
- Memory: **Claude Mem** (uzun vadeli) + **Redis** (kısa vadeli session) + **pgvector** (semantik)

---

## 🎭 SECRET PROMPT CODES (günlük kullanım)

| Kod | Ne yapar | NUR Finance'te örnek |
|-----|----------|----------------------|
| `bluff` | 5 paragraf yerine tek cevap | "bluff — AAPL earnings beat mi?" |
| `messy` | Kategorili açılım, tekrarsız | "messy — risk factors for TSLA Q4" |
| `pre-mortem` | 5 fail modu önceden bul | "pre-mortem — NUR Terminal deployment plan" |
| `rubric` | Çalışmanı puanla + zayıflık | "rubric — bu backtest raporu" |
| `fact-check` | Her iddiayı sorgula | "fact-check — bu AI özeti" |

Kullanım: prompt'un başına ekle. Örnek:
```
pre-mortem Antigravity'de ilk commit için hangi 5 şey yanlış gidebilir?
```

---

## 🏗️ 5 BÜYÜK PROJE KATMANI (1 haftasonu sprint her biri)

Bunlar NUR Finance'in **içinde** birer modül olacak:

### 1. AI Operating System Dashboard
- Takvim + email + task + connected tools tek view
- Her sabah otomatik güncellenir
- **Dosya:** `src/app/dashboard/ai-os/page.tsx`
- **Agent:** Orchestrator (chief-of-staff)

### 2. AI Second Brain
- Her şey atılır, library sürekli genişler
- RAG with pgvector
- **Dosya:** `src/app/brain/page.tsx`, `supabase/schema/brain.sql`
- **Agent:** Skills Agent + Memory

### 3. Executive Assistant (Hermes-style)
- Sabah brifi + akşam özeti
- Hedeflere göre ilerleme
- **Dosya:** `src/app/assistant/page.tsx`
- **Agent:** Orchestrator + daily cron

### 4. Marketing / Content Agent
- Social media tarar, değerli içerik önerir
- Bloomberg TV için senaryo üretir
- **Dosya:** `scripts/generate_bloomberg_v2.py` (✅ zaten var)
- **Agent:** Router + Skills

### 5. Chief of Staff AI (ustalık projesi)
- 6 alt-agent'ı delege eder: Research / Risk / Trade / News / Compliance / Marketing
- Her birini Claude Sonnet 5.5 ile çalıştırır, maliyeti OmniRoute optimizasyonu ile düşürür
- **Dosya:** `core_engine/chief-of-staff.ts`
- **Agent:** Orchestrator (master)

---

## 📋 FAZLI KURULUM SIRASI

### 🟢 FAZ A — Bugün (ücretsiz, 10 dk)
```powershell
# Claude Code plugin'leri (sırayla)
claude plugin install firecrawl@anthropic-plugin-directory
claude plugin install claude-code-setup@anthropic-plugin-directory
claude plugin install equity-research@anthropic-plugin-directory
claude plugin install pyvar-portfolio-analytics@anthropic-plugin-directory
claude plugin install claude-code-survival-kit@anthropic-plugin-directory
claude plugin install omniout@anthropic-plugin-directory
claude plugin install impact-analysis@anthropic-plugin-directory
claude plugin install agent-evaluation@anthropic-plugin-directory
```

### 🟡 FAZ B — Bu hafta (API key gerekiyor)
```powershell
# PostHog — proje analytics
claude plugin install posthog@anthropic-plugin-directory
# Sonra https://posthog.com/signup → API key → .env'e POSTHOG_KEY

# 42Crunch — API güvenlik
claude plugin install 42crunch-api-security-testing@anthropic-plugin-directory

# Perplexity MCP — canlı web araştırma
claude mcp add perplexity --scope user --env PERPLEXITY_API_KEY=pplx-xxx -- npx -y server-perplexity-ask
```

### 🔵 FAZ C — Bu ay (opsiyonel)
- Strix (docker, pentest)
- Reach (gated scraping — ToS dikkat)
- Instagram plugin (sosyal medya runtime)

---

## 🤖 ANTIGRAVITY İÇİN OTOMATİK YÜKLEME

Bu dosyayı Antigravity açtığında şu promptu kullan:

```
@NUR_TOOL_ARSENAL.md oku. FAZ A'daki bütün plugin'leri kur, 
her birini kurduğunda bir satır onay ver. Takıldığında dur, sor.
```

Veya manuel one-shot (PowerShell):

```powershell
# Tek seferde FAZ A kurulumu
$plugins = @(
    'firecrawl',
    'claude-code-setup',
    'equity-research',
    'pyvar-portfolio-analytics',
    'claude-code-survival-kit',
    'omniout',
    'impact-analysis',
    'agent-evaluation'
)
foreach ($p in $plugins) {
    Write-Output "Installing $p..."
    claude plugin install "$p@anthropic-plugin-directory" 2>&1 | Select-Object -Last 3
}

Write-Output ''
Write-Output 'Verifying...'
claude plugin list
```

---

## 🎯 ÖNERDİĞİM SIRA

1. **ŞİMDİ:** FAZ A'yı çalıştır (8 plugin, ücretsiz, 10 dakika)
2. **YARIN:** `equity-research` ile ilk `/morning-note` üret, panele embed et
3. **SONRA:** `pyvar-portfolio-analytics` ile Portfolio Panel'ı güçlendir
4. **SONRA:** PostHog + 42Crunch (API key gerektiriyor)
5. **İLERİ:** Chief of Staff orchestrator'u LangGraph ile kur

---

**Hazırlayan:** NUR Finance AI Mimari
**Son güncelleme:** 2026-11-06
**Önceki dokümanlar:** `NUR_SUPER_YAPI_MASTER_BLUEPRINT.md`, `PHASE_1_SETUP_GUIDE.md`
