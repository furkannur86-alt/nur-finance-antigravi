# 🧹 NUR Finance — Clean Roadmap

**Tarih:** 2026-11-06
**Durum:** 4 wave eliminasyon tamamlandı, dev server canlı (200)
**Kalan:** Commit + Wave 5 (ileri temizlik için notlar)

---

## ✅ WAVE 1 — Orphan panel / lib silindi (14 dosya değişikliği)

### Silinen dosyalar (6)
| Dosya | Sebep |
|-------|-------|
| `src/components/trading/WISHFrameworkPanel.tsx` | Kullanıcı: "WISH ne olduğunu bilmiyorum, sil" |
| `src/components/orbital/CivilizationTerminalPanel.tsx` | Kullanıcı: "Civilization terminals, hiçbir şey değil" |
| `src/components/encyclopedia/EncyclopediaPanel.tsx` | Kullanıcı: "Encyclopedia yapmayalım" |
| `src/components/education/NurEducationPanel.tsx` | Kullanıcı: "Education de aynı grup, sil" |
| `src/lib/strategies/wish-framework.ts` | WISH paneli silindi |
| `src/lib/data/encyclopedia.ts` | Encyclopedia paneli silindi |

### Düzenlenen dosyalar (6) — import + case + menu + label referansları temizlendi
- `src/app/page.tsx` (4 import + 4 case)
- `src/components/layout/FloatingWindowManager.tsx` (4 dynamic + 4 case)
- `src/components/layout/ModuleLauncher.tsx` (4 menu entry)
- `src/components/layout/CommandPalette.tsx` (3 entry + "& WISH" label trim)
- `src/components/layout/TopBar.tsx` (4 label mapping)
- `src/components/layout/StatusBar.tsx` (2 label)

---

## ✅ WAVE 2 — NurEarth 3D Globe: militari/oyun katmanları nötürlandı

### Silinen dosyalar (6)
| Dosya | Boyut | Ne idi |
|-------|-------|--------|
| `src/lib/geo/osintIntelligenceEngine.ts` | 10 KB | OSINT/SIGINT askeri istihbarat |
| `src/lib/geo/planetaryDefense.ts` | 3.8 KB | Apophis asteroid + Starlink filosu |
| `src/lib/geo/orbitalAudio.ts` | 5.8 KB | Kokpit ses efektleri (target lock, scan chirp) |
| `src/lib/geo/orbitalShaders.ts` | 1.7 KB | DEFCON holo + atmosfer glow shader |
| `src/lib/geo/tacticalUnits136.ts` | 19.8 KB | 136 NATO ORBAT muharebe birimi |
| `src/lib/geo/cyberWarfareData.ts` | 7 KB | Siber saldırı yayları + defense node |

### NurEarth3DGlobe.tsx — 6 import stub'landı
Direkt silmek yerine, `src/components/geopolitics/NurEarth3DGlobe.tsx` içinde silinen import'ların yerine **boş değer / no-op stub'lar** eklendi. Böylece 85 KB'lık bileşen compile olmaya devam eder, ilgili UI bölümleri boş liste gösterir (toggle kapalıymış gibi).

**Sonuç:** NurEarth 3D artık sadece finans-jeofizik katmanlı:
- ✅ `countryBorders`, `unCountryData`, `globalBourseData`
- ✅ `mineralResources`, `deepEarthExplorationEngine`, `spaceWeather`
- ✅ `issTracker`, `orbitalData`, `orbitalTextures` (SST + weather radar dokuları)
- ✅ `institutionalIntelligenceEngine` (finans tarafı için tutuldu)

**Sonraki adım:** NurEarth3DGlobe.tsx'in kendi içindeki "OSINT ticker bar", "cyber attack arcs render", "military unit markers" UI bloklarını da silip boyutu 85 KB → ~40 KB'a indirmek.

---

## ✅ WAVE 3 — Sovereign fantezi narrative temizliği

### `src/app/api/verify-sovereign-key/route.ts` — tam yeniden yazıldı
**Kaldırılan fantezi:**
- "$840.40B treasury" + 5-tier allocation (physical gold, NATO debt, rare earth, hydrocarbons, quantum compute)
- "Göktürk-Nur Relativistic Invariant 42·13·35·55"
- "OMEGA_SOVEREIGN_ADMIRAL" clearance level
- Commander: "Kaan Selçuk Demir & Elif Nur Erdem"
- NATO STANAG-4586 + BRICS+ Dual-Bridge
- Fleet sync status: 36 ships, 18 civilizations
- Hard-coded passkey listesi: FURKAN, BOZKURT-TITAN, NUR-FLAGSHIP, 54751113

**Yeni davranış:** Tek env-tabanlı admin passkey (`SOVEREIGN_ADMIN_PASSKEY`). Sadece `{valid, role, issuedAt}` döner.

### `src/lib/sovereign/vaultBridgeState.ts` — fantezi sabitleri kaldırıldı
- `VAULT_BASE_USD = 840_400_000_000` → `Number(process.env.NUR_VAULT_BASE_USD ?? 0)`
- `VAULT_SHARE` → env override edilebilir
- `VAULT_ID = "54751113"` → `process.env.NUR_VAULT_ID ?? "nur-vault-default"`
- `INVARIANT = [42, 13, 35, 55]` → **export kaldırıldı**, internal `LEGACY_DEV_SEQUENCE` olarak dev fallback
- `validateInvariant()` → artık `NUR_VAULT_ADMIN_SECRET` env'ini destekliyor; env yoksa legacy davranış korunuyor (geriye uyumluluk)

---

## ✅ WAVE 4 — 36 "Civilization" terminal HTML çöpü silindi

### Silinen
- `public/*TERMINAL.html` — **39 dosya, ~787 KB**
  - Abbasid, Maurya, Shanti Vision, Rurik, Tatar, Mir Orbital, Al Amal, Persepolis, Kazan, Ayutthaya, Tehran, Zenith, Habsburgo, Goryeo, Tokugawa, Bourbon, Seoul, Liberal Vizyon, Aztec, Kilwa, Tang, NUR Finans Captain, Walkure, Paz Del Sol, Nova Roma, Valkyrie Arctic, Tudor, Harmony Global, L'Aurore Monde, Pax Horizon, Berlin Techno, Rio Samba, Ubuntu Harmony, Milan Fashion, Bali Tropics, Stockholm Aurora + 3 genel
- `scripts/build_all_36_terminals.mjs` — **60 KB builder script**

### Değişiklik yapılmayan (sonra gözden geçirilecek)
- `src/lib/broadcast/civilizationalShips.ts` (42 KB) — `/api/fleet/*` tarafından kullanılıyor; bu dosyadaki "36 regional mining node" konsepti NUR Coin DePIN için anlamlı, ama fantezi isimleri (BOZKURT-TITAN, Walkure, Rurik vs.) **sonraki temizlik sprintinde** nötr bölge kodlarına (TR-NORTH, UK-SOUTH, DE-WEST) çevrilecek.

---

## 📊 Toplam Bilanço

| Kategori | Sayı |
|----------|------|
| Silinen dosya (kesin) | **52** (6 Wave-1 + 6 Wave-2 + 39 Wave-4 HTML + 1 builder) |
| Düzenlenen dosya | **~15** |
| Toplam disk tasarrufu | **~930 KB** |
| Dev server sağlık durumu | **200** ✅ (main + live-snapshot) |
| Build-breaking değişiklik | **0** |

---

## 🎯 KESİN KARARLAR ÖZET (user → me)

| Grup | Karar | Durum |
|------|-------|-------|
| A — Umay admin interface | **TUT** | Değişmedi |
| B — Sovereign/Vault | **TUT (temizle)** | Wave 3 tamamlandı (vault state + verify-key) |
| C — NUR Coin blockchain | **TUT (aktif proje)** | Değişmedi |
| D — Fleet / Mining | **TUT (DePIN)** | Değişmedi; civilizationalShips.ts fantezi naming sonra |
| E — Geo/Jeofizik | **4 sil, 6 tut** | Wave 2 tamamlandı |
| F — WISH + Civilization terminals | **SİL** | Wave 1 tamamlandı |
| G — Compute For Access | **TUT (akıllı monetization)** | Değişmedi |
| H — Encyclopedia + Education | **SİL** | Wave 1 tamamlandı |
| I — 36 Terminal HTML | **SİL (çöp)** | Wave 4 tamamlandı |
| J — 30 Karakter/Avatar | **TUT (NUR TV)** | Değişmedi |
| K — Patent docs | **TUT (referans)** | Değişmedi |

---

## 📋 İleri Temizlik (Wave 5+)

Bunlar yapılabilir ama acil değil:

### A. NurEarth3DGlobe.tsx içini sadeleştir (85 KB → ~40 KB hedef)
- OSINT ticker drawer UI blokları
- Cyber attack arc 3D render loop
- Military unit marker rendering (TACTICAL_UNITS uses)
- DEFCON audio button
- "LIVE OSINT / SIGINT / CYBERINT" header + wire bar

### B. civilizationalShips.ts (42 KB) fantezi naming temizliği
- BOZKURT-TITAN, Walkure, Rurik Capital → TR-NORTH, DE-WEST, RU-CENTRAL (generic)
- "Göktürk-Nur sovereignty" dialectic alanlarını sil
- Keep: hashrate telemetry, wallet address pattern (anonim), mining pool structure

### C. UI label cleanup (zararsız tekstler)
- `UmayMasterTerminalPanel`: "SOVEREIGN INVARIANT SWEEP" → "Vault sweep"
- `UmayBossTerminal`: "INVARIANT 42 · 13 · 35 · 55 // LOCKED" → kaldır veya "Admin verified"
- `MasterFleetMiningAdminPanel`: "MASTER VAULT: #54751113 ($840.40B USD INVARIANT)" → "Vault: env-driven"
- `BacktestPanel`: "CRYPTOGRAPHIC INVARIANT: #54751113" → kaldır
- `SovereignVaultPOSPanel`: "INVARIANT NUMBER" label → kaldır
- `src/lib/i18n/translations.ts`: WISH/Encyclopedia çeviri anahtarlarını temizle
- `src/types/index.ts`: `WISHFrameworkScore` interface — AIQuantCopilot hâlâ kullanıyor, kalsın

### D. Doküman konsolidasyonu
- Overlapping docs birleştir: CLAUDE_PLAN.md + CLAUDE_MEDIA_PRODUCTION_MASTER_PLAN.md + AUTONOMOUS_OVERNIGHT_MASTER_ROADMAP.md
- `UMAY_GUL_NUR_VARLIK_VE_FIKRI_MULKIYET_DEKLARESI.md` duplicate (bir 9 KB, bir 0.6 KB) → bir tanesi sil
- `CHARACTERS_MASTER_REGISTRY.md` kalsın (30 avatar için)

### E. 36-ship fleet yapısı → 3-5 region
Kullanıcı DePIN için 36 ship gerekmiyor:
- TR, EU, US, APAC, GLOBAL — 5 bölgesel havuz yeter
- `src/lib/broadcast/civilizationalShips.ts` → `src/lib/mining/regions.ts` olarak yeniden yaz

---

## 🚀 Şimdi ne yapıyoruz?

**Önerim:**
1. **Commit et** — bu temizliği kalıcı yapalım (ör. 4 wave için 4 commit)
2. **Dev server'ı yeniden başlat** — tüm imports/types fresh yüklensin
3. **UI'ı tarayıcıda gör** — NurEarth 3D hâlâ render ediyor mu, geopolitics paneli boş görünüyor mu
4. Wave 5 (İleri Temizlik) sonraki oturumda

---

**Hazırlayan:** Claude Code (bu session)
**Antigravity ile paralel:** Yok, eliminasyon tamamı Claude Code tarafından yapıldı
**Önceki dokümanlar:** `PROJECT_AUDIT.md`, `NUR_TOOL_ARSENAL.md`, `NUR_VISION_V2_GLOBAL_EXPANSION.md`
