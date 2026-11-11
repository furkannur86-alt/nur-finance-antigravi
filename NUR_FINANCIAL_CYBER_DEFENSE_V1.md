# NUR FINANCIAL CYBER DEFENSE SUITE (NUR-FCDS) v1.0

**Yazar Heyet:** PhD Financial Cybersecurity, Threat Intelligence & Banking Defense Panel (SWIFT/FIX 4.4 Architect + DORA/BaFin BAIT Auditor + Enterprise SOC Monetization Lead)  
**Tarih:** 11 Kasım 2026 | **Hedef Pazar:** Bankalar & Borsalar, Hedge Fonlar & Prop Desks, UHNW & Aile Ofisleri  
**Mevcut Temel Dosyalar:** `src/app/api/cyber-threats/route.ts`, `src/components/geopolitics/CyberThreatRadarPanel.tsx`, `src/lib/security/api-key-vault.ts`, `hash.ts`, `totp.ts`

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ & PAZAR KONUMLANDIRMA

Finansal kurumlara saldırılar artık basit çevre ağ taramasından çıkmış; **BGP/RPKI rota kaçırma**, **FIX 4.4 / SWIFT mesaj manipülasyonu**, **denizaltı fiber kablo gecikme enjeksiyonu**, **Quant AI prompt injection (Shadow-AI)** ve **SEC Form 8-K öncesi Ransomware veri sızıntısı** boyutuna geçmiştir. Ayrıca AB **DORA 2025 (EU 2022/2554)** ve **BaFin BAIT** düzenlemeleri 4 saat içinde zorunlu olay bildirimi (ciro %2'ye varan ceza riski) dayatmaktadır.

**NUR-FCDS**, halihazırda var olan Siber Radarı (`CYBER` / `F7 GTCRA`) ve `api-key-vault.ts` kriptografik temelini **yüksek marjlı kurumsal MDR / SOC SaaS ve Retainer ürününe** çevirir.

---

## BÖLÜM 1 — 3 HEDEF MÜŞTERİ DİKEYİ & YAZILIM MİMARİSİ

### 1.1. Bankalar, Takas Kurumları & Borsalar
- **BGP ASN Hijack & RPKI ROV Canlı İzleme (`bgp-rpki-monitor.ts`):** RIPE RIS & RouteViews BMP akışlarından `VALID`, `INVALID_ASN` ve sub-prefix `INVALID_LENGTH` rota anomalilerini yakalar (DE-CIX, ICE, CME, SWIFT VPN geçitleri).
- **FIX 4.4 & SWIFT ISO 20022 Anomali IDS (`swift-fix-ids.ts`):**
  - Tag 34 `MsgSeqNum` sıra atlama ve `PossDupFlag` tekrar saldırı tespiti,
  - Tag 11 `ClOrdID` çarpışma / yetkisiz emir enjeksiyonu kontrolü,
  - `SenderCompID` / `TargetCompID` taklidi ve `>500 msg/s` mikro-patlama quote stuffing tespiti,
  - SWIFT MT103/MT202 & `pacs.008` mesai dışı / yeni BIC / $\mu + 3.5\sigma$ tutar sapması uyarıları.
- **Denizaltı Kablo & Kolokasyon Gecikme-Kaçırma Tespiti:** LD4↔NY4, Süveyş↔Singapur hatlarında TWAMP $>1.8\text{ ms}$ açıklanamayan gecikme sıçraması alarmı.
- **Otomatik DORA 2025 / BaFin BAIT Raporlama Motoru (`dora-compliance-engine.ts`):** ESA RTS kriterlerini (`>= 120 dk` kesinti, `>= €100K` kayıp, `>= 100K` veya `%10` müşteri) otomatik puanlayıp **4 saatlik İlk Bildirim / 72s Ara / 1 Ay Nihai Rapor** JSON/XBRL çıktısı üretir.

### 1.2. Hedge Fonlar, Prop Desks & Quant Şirketleri
- **Zero-Knowledge API Key Vaulting (`api-key-vault.ts` güçlendirmesi):** PBKDF2 (300K iterasyon) + AES-256-GCM + opsiyonel **2-of-3 Quorum / WebAuthn FIDO2 PRF**; düz metin borsa anahtarları asla sunucuya çıkmaz, imzalamalar tarayıcı WebCrypto bellek alanında sıfırlamalı (zeroization) yapılır.
- **Quant Copilot Shadow-AI & Prompt-Injection Güvenlik Duvarı (`ai-copilot-firewall.ts`):**
  - *Gelen (Inbound):* SEC dosyaları, bilanço transkriptleri ve haber akışlarındaki gizli prompt injection ("ignore previous instructions") ve zero-width Unicode steganografi saldırılarını temizler.
  - *Giden (Outbound DLP):* Özel alfa formüllerinin, portföy ağırlıklarının ve API anahtarlarının (`sk-...`, `AKIA...`) model çıktısıyla sızmasını engeller.
- **Dark-Web & Ransomware Pre-8K Erken Uyarı Beslemesi:** LockBit/Akira/Cl0p sızıntılarını SEC Form 8-K (Item 1.05) açıklanmadan **12–72 saat önce** tespit edip hisse/opsiyon risk modellemesine (`/api/cyber-threats`) aktarır.

### 1.3. Yüksek Varlıklı Bireyler (UHNW) & Aile Ofisleri ("Concierge Security")
- **Donanım Passkey (FIDO2 Level-3) & BEC/PE-VC Çağrı Simülasyonu:** Sahte sermaye çağrısı IBAN değişimi ve yönetici kimlik taklidi (BEC) tespiti.
- **SIM-Swap Koruma & 48 Saatlik İşlem Kilidi:** Hat/ICCID değişiklik sinyali algılandığında non-custodial işlem imzalama modülünü kilitler.
- **Web3 Wallet Drainer Firewall (`wallet-drainer-shield.ts`):** `eth_signTypedData_v4`, `Permit2`, `setApprovalForAll` çağrılarını imzadan önce bytecode & adres simülasyonuyla tarar; sahte Create2/zero-transfer adres zehirlenmesini engeller.

---

## BÖLÜM 2 — KODLANACAK MODÜLLER & REPO YERLEŞİMİ

```
src/lib/security/
├── swift-fix-ids.ts            # FIX 4.4 Tag 34/11/49/56 & SWIFT anomaly parser/IDS
├── dora-compliance-engine.ts   # DORA 2025 Art 18/19 & BaFin BAIT 4h/72h/1m JSON/report engine
├── ai-copilot-firewall.ts      # Quant LLM Indirect Prompt Injection & Outbound Alpha DLP
├── bgp-rpki-monitor.ts         # RPKI ROV & ASN Valley-Free hijack analyzer
└── wallet-drainer-shield.ts    # EIP-712 / Permit2 / approval pre-sign simulation
```
Ve UI/API genişletmeleri:
- `src/app/api/cyber-threats/route.ts` içerisine `bankingTelemetry` (`bgpRpkiInvalidCount24h`, `fixProtocolAnomalies24h`, `subseaCableMicroLatencyJitterMs`, `doraMajorIncidentStatus`) eklenir.
- `src/components/geopolitics/CyberThreatRadarPanel.tsx` içerisine `ALL | BANK_SWIFT | HEDGE_AI | DORA_REPORT | CONCIERGE` sekmeleri + **DORA 2025 / BaFin Olay Raporlayıcı Modalı** eklenir.

---

## BÖLÜM 3 — KURUMSAL RETAINER FİYATLANDIRMASI

| Paket | Aylık Ücret (Yıllık Kontrat) | Hedef Müşteri | Çekirdek Kapsam & SLA |
|---|---|---|---|
| **Tier 1: Sentinel Desk** | **$3,500 / ay** | Aile Ofisleri, Butik Hedge Fonlar, UHNW | Pre-8K dark-web alarm, ZK API Vault, AI Copilot Firewall, Wallet Drainer Shield, 4s SLA |
| **Tier 2: Institutional Cyber Vanguard** | **$9,500 / ay** | Orta Ölçekli Varlık Yöneticileri, Bölgesel Bankalar | Tier 1 + FIX 4.4 / SWIFT IDS + BGP RPKI ROV + Kablo gecikme probu + DORA ön analiz + 15dk SOC köprüsü |
| **Tier 3: Sovereign Bank & Exchange Fortress** | **$25,000 / ay** | Tier-1 Bankalar, Takas/Borsalar, Egemen Fonlar | Tier 2 + Otomatik DORA/BaFin BAIT ihbar paketi, TWAMP kolokasyon probu, TIBER-EU TLPT test modülü, 5dk PhD CTI Lead SLA |

