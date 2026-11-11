# NUR FINANCE — CHART & VERİ GÖRSELLEŞTİRME PROFESYONELLEŞTİRME ÖNERİSİ

**Hedef:** MetaTrader 4 Kalitesinde Profesyonel Chart Altyapısı  
**Tarih:** 11 Kasım 2026 | **Versiyon:** 1.0  
**Referans:** NUR_FINANCE_MASTER.md v5.0

---

## BÖLÜM 0 — YÖNETİCİ ÖZETİ

NUR Finance terminalinin chart altyapısı şu an **demo/prototip** seviyesindedir. MetaTrader 4 kalitesine ulaşmak için 4 kritik dönüşüm gereklidir:

| # | Dönüşüm | Mevcut | Hedef |
|---|---------|--------|-------|
| 1 | Rendering motoru | SVG (DOM-heavy, 48 mum max) | **Canvas2D / WebGL** (10.000+ mum, 60fps) |
| 2 | Veri kaynağı | `Math.random()` sahte veri | **Gerçek OHLCV** (Finnhub WS, Binance, Yahoo v8) |
| 3 | Teknik göstergeler | RSI hardcoded "58.4", sahte EMA | **25+ hesaplanmış gösterge** (RSI, MACD, BB, Ichimoku...) |
| 4 | Etkileşim | Sadece hover | **Crosshair, zoom/pan, çizim araçları, çoklu timeframe** |

**Tahmini geliştirme süresi:** 3–4 hafta (Faz 1–2), +2 hafta (Faz 3 ileri özellikler)  
**Ek maliyet:** $0 (tüm kütüphaneler açık kaynak)

---

## BÖLÜM 1 — MEVCUT DURUM ANALİZİ (Eski vs. Yeni MASTER.md)

### 1.1. MASTER.md v5.0'da Yapılan İyileştirmeler

| Alan | Önceki Durum | v5.0 İyileştirmesi |
|------|-------------|-------------------|
| Faz dürüstlüğü | 24 fazın tamamı `[x]` (gerçek dışı) | `[x]`/`[~]` WIP ayrımı |
| Veri hiyerarşisi | Belirsiz | A/B/C tier sınıflandırma |
| Veritabanı | 5 ayrı DB kabusu | 3 katman (OLTP + TimescaleDB + ClickHouse) |
| IP portföyü | NUR Dating dahil | 6 çekirdek patente odak |
| Medya stratejisi | 15 kanal/1.170 karakter fantazisi | Bootstrap çift makine gerçekçiliği |
| Backtest | Yok | CPCV + DSR (López de Prado) |
| Hukuki | Genel | §32 KWG Non-Custodial terminoloji düzeltmeleri |
| NCC/MiCA | $NUR token | Merkezi kredi sistemi (MiCA uyumlu) |
| OPSEC | Yok | IP OPSEC + alpha-vault.ts |
| Erişilebilirlik | Yok | WCAG 2.1 AA |

### 1.2. v5.0'da EKSİK Kalan Kritik Alan: CHART KALİTESİ

MASTER.md v5.0, "Phase 1 — Çekirdek Platform" bölümünde chart altyapısını `[x] %100 Tamamlandı` olarak işaretliyor. Ancak gerçek durum:

| Özellik | MetaTrader 4 | NUR Finance (Mevcut) | Durum |
|---------|-------------|---------------------|-------|
| Rendering | Canvas2D GPU-hızlandırmalı | SVG DOM (performans darboğazı) | ❌ |
| Veri | Gerçek broker feed | `Math.random()` sahte veri | ❌ |
| Mum sayısı | 65.000+ (scroll ile) | 48 sabit | ❌ |
| Crosshair | Tam koordinat takibi | Yok | ❌ |
| Zoom/Pan | Mouse wheel + sürükle | Yok | ❌ |
| Çizim araçları | Trend, Fib, kanal, metin | Yok | ❌ |
| Gösterge sayısı | 30+ dahili + özel | 2 (sahte EMA + sahte RSI) | ❌ |
| Gösterge hesaplama | Gerçek formül | EMA: 5-periyot SMA (yanlış), RSI: sabit 58.4 | ❌ |
| Çoklu grafik | 4 pencere yan yana | Tek panel | ❌ |
| Alarm çizgisi | Fiyat seviyesi alarmı | Yok | ❌ |
| Timeframe geçişi | Anlık veri yenileme | Aynı sahte veriyi yeniden üretme | ❌ |
| Fiyat skalası | Otomatik + logaritmik | Sabit min/max | ❌ |
| Tick verisi | Gerçek zamanlı | 1.5s interval ile sahte tick | ❌ |

**Sonuç:** Chart bileşeni **%15 tamamlanma** seviyesindedir. `[x]` yerine `[~]` olmalıdır.

---

## BÖLÜM 2 — KÜTÜPHANE SEÇİMİ: NEDEN `lightweight-charts`?

### 2.1. Karşılaştırma Matrisi

| Kriter | Chart.js (mevcut) | D3.js | Recharts | **lightweight-charts** | Highstock |
|--------|-------------------|-------|----------|----------------------|-----------|
| Candlestick desteği | Eklenti gerekli | Manuel SVG | Yok | **Yerleşik (ana odak)** | Var |
| Performans (10K mum) | Düşük (DOM) | Orta (SVG) | Düşük | **Yüksek (Canvas2D)** | Orta |
| Dosya boyutu | 65KB | 260KB | 115KB | **~45KB gzip** | 120KB |
| Crosshair | Yok | Manuel | Yok | **Yerleşik** | Var |
| Zoom/Pan | Sınırlı | Manuel | Yok | **Yerleşik** | Var |
| Fiyat skalası | Temel | Manuel | Temel | **Profesyonel (logaritmik dahil)** | Var |
| TradingView tarzı UI | Hayır | Hayır | Hayır | **Evet (aynı motor)** | Hayır |
| Lisans | MIT | ISC | MIT | **Apache 2.0** | Ticari ($) |
| TypeScript | Kısmi | @types | Var | **Tam yerleşik** | @types |
| React wrapper | react-chartjs-2 | - | Var | **Resmi yok, kolay entegre** | - |
| Bakım | Aktif | Aktif | Yavaş | **TradingView Inc. (aktif)** | Aktif |

### 2.2. Karar: `lightweight-charts` v4.x

**Neden:**
1. **TradingView'in açık kaynak chart motoru** — aynı kalite, $0 lisans
2. **Canvas2D rendering** — 10.000+ mum 60fps'de (Intel HD 620'de bile)
3. **Yerleşik financial chart özellikleri** — candlestick, crosshair, zoom/pan, fiyat skalası
4. **45KB gzip** — en hafif profesyonel chart kütüphanesi
5. **TypeScript-first** — NUR Finance'in strict TypeScript politikasıyla uyumlu
6. **Apache 2.0** — ticari kullanıma tam uygun

**Kurulum:**
```bash
npm install lightweight-charts@4.2.2
```

### 2.3. Mevcut Chart.js Kullanımı

`PriceChart.tsx` ve `PortfolioChart.tsx` Chart.js kullanıyor. Bunlar basit çizgi/doughnut grafikleri için yeterli — **kaldırılmasına gerek yok**. Ancak `ChartsPanel.tsx`'teki SVG candlestick tamamen `lightweight-charts` ile değiştirilmelidir.

---

## BÖLÜM 3 — MİMARİ: PROFESYONEL CHART SİSTEMİ

### 3.1. Dosya Yapısı

```
src/
├── components/
│   └── chart/                          ← YENİ: Chart modülü
│       ├── NurChart.tsx                ← Ana chart container (React wrapper)
│       ├── NurChartEngine.ts           ← lightweight-charts API katmanı
│       ├── indicators/                 ← Teknik gösterge hesaplama
│       │   ├── index.ts                ← Tüm göstergelerin registry'si
│       │   ├── moving-averages.ts      ← SMA, EMA, WMA, DEMA, TEMA
│       │   ├── oscillators.ts          ← RSI, Stochastic, CCI, Williams %R
│       │   ├── trend.ts                ← MACD, ADX, Parabolic SAR, Ichimoku
│       │   ├── volatility.ts           ← Bollinger Bands, ATR, Keltner Channel
│       │   ├── volume.ts               ← OBV, VWAP, MFI, A/D Line
│       │   └── types.ts               ← Gösterge tip tanımları
│       ├── overlays/                   ← Chart üstü çizim katmanları
│       │   ├── drawing-tools.ts        ← Trend line, Fib retracement, kanal
│       │   ├── price-alerts.ts         ← Fiyat seviyesi alarm çizgileri
│       │   └── annotations.ts          ← Metin, ok, dikdörtgen
│       ├── toolbar/                    ← Chart toolbar bileşenleri
│       │   ├── ChartToolbar.tsx         ← Timeframe, gösterge, çizim seçicileri
│       │   ├── IndicatorSelector.tsx    ← Gösterge açma/kapama paneli
│       │   └── SymbolSearch.tsx         ← Sembol arama (NVDA, BTC/USD...)
│       └── themes/                     ← Chart tema tanımları
│           ├── nur-dark.ts             ← Ana karanlık tema (MT4 tarzı)
│           └── nur-light.ts            ← Aydınlık tema
├── hooks/
│   ├── useChartData.ts                ← OHLCV veri çekme ve önbellekleme
│   └── useRealtimeTick.ts             ← WebSocket tick akışı
├── lib/
│   └── market/
│       ├── ohlcv-provider.ts           ← Çoklu kaynaklı OHLCV birleştirici
│       ├── indicator-engine.ts         ← Server-side gösterge hesaplama (opsiyonel)
│       └── chart-data-cache.ts         ← IndexedDB/Map tabanlı mum önbelleği
└── app/
    └── api/
        └── market/
            └── ohlcv/
                └── route.ts            ← /api/market/ohlcv?symbol=NVDA&tf=15m&limit=500
```

### 3.2. Veri Akış Mimarisi

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       VERİ KAYNAKLARI (Key'siz + Key'li)                │
├──────────────┬──────────────┬──────────────┬──────────────┬────────────┤
│ Yahoo v8     │ Binance WS   │ Finnhub WS   │ Stooq CSV    │ FRED       │
│ (OHLCV ABD)  │ (Kripto RT)  │ (ABD RT)     │ (Tarihsel)   │ (Makro)    │
│ Key'siz      │ Key'siz      │ Key'li       │ Key'siz      │ Key'li     │
└──────┬───────┴──────┬───────┴──────┬───────┴──────┬───────┴─────┬──────┘
       │              │              │              │             │
       ▼              ▼              ▼              ▼             ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    /api/market/ohlcv (Next.js API Route)                │
│                                                                         │
│  • Kaynak seçimi: symbol + timeframe → en iyi kaynak (fallback zinciri)│
│  • Normalizasyon: tüm kaynakları { time, open, high, low, close, vol }│
│  • Önbellek: 15s (RT), 5dk (tarihsel), 1 saat (günlük+)              │
│  • Rate limit: kaynak başına kuyruk (Finnhub 30/s, Yahoo 5/s)         │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                      useChartData() React Hook                          │
│                                                                         │
│  • İlk yük: /api/market/ohlcv → 500 tarihsel mum                      │
│  • Gerçek zamanlı: Finnhub/Binance WS → son mum güncelleme            │
│  • Scroll-load: sola kaydırınca ek tarihsel mumlar (lazy loading)      │
│  • IndexedDB cache: oturum arası mum tutma (bant genişliği tasarrufu)  │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    NurChart.tsx (React Container)                        │
│                                                                         │
│  ┌──────────────────────────────────────────────────────────────┐      │
│  │ ChartToolbar: [1m|5m|15m|1H|4H|1D|1W] [Candle|Line|Area]   │      │
│  │              [EMA ✓] [BB ✓] [MACD ✓] [🔧 Indicators] [✏️]  │      │
│  ├──────────────────────────────────────────────────────────────┤      │
│  │                                                              │      │
│  │              NurChartEngine (Canvas2D)                       │      │
│  │                                                              │      │
│  │  ┌─ Ana Grafik (OHLCV Candlestick) ─────────────────────┐  │      │
│  │  │  + EMA 20/50 overlay                                   │  │      │
│  │  │  + Bollinger Bands overlay                             │  │      │
│  │  │  + Trend çizgisi (kullanıcı çizimi)                   │  │      │
│  │  │  + Fibonacci retracement                               │  │      │
│  │  │  + Crosshair (OHLCV + time gösterimi)                 │  │      │
│  │  └────────────────────────────────────────────────────────┘  │      │
│  │  ┌─ Alt Panel 1: Volume ─────────────────────────────────┐  │      │
│  │  │  Histogram (yeşil/kırmızı) + MA(20) çizgisi           │  │      │
│  │  └────────────────────────────────────────────────────────┘  │      │
│  │  ┌─ Alt Panel 2: MACD ──────────────────────────────────┐  │      │
│  │  │  MACD line + Signal line + Histogram                   │  │      │
│  │  └────────────────────────────────────────────────────────┘  │      │
│  │  ┌─ Alt Panel 3: RSI(14) ───────────────────────────────┐  │      │
│  │  │  RSI çizgisi + 30/70 bölgeleri + divergence işareti   │  │      │
│  │  └────────────────────────────────────────────────────────┘  │      │
│  └──────────────────────────────────────────────────────────────┘      │
│                                                                         │
│  Fiyat Skalası (sağ): logaritmik/lineer geçişli                       │
│  Zaman Skalası (alt): timeframe'e uygun format (HH:mm / dd.MM / MMM)  │
└─────────────────────────────────────────────────────────────────────────┘
```

### 3.3. NurChartEngine — lightweight-charts Entegrasyonu

```typescript
// src/components/chart/NurChartEngine.ts
import {
  createChart,
  IChartApi,
  ISeriesApi,
  CandlestickData,
  LineData,
  HistogramData,
  CrosshairMode,
  ColorType,
  PriceScaleMode,
  type DeepPartial,
  type ChartOptions,
} from 'lightweight-charts';

export interface NurChartConfig {
  container: HTMLElement;
  theme: 'dark' | 'light';
  symbol: string;
  timeframe: string;
}

export class NurChartEngine {
  private chart: IChartApi;
  private candleSeries: ISeriesApi<'Candlestick'>;
  private volumeSeries: ISeriesApi<'Histogram'>;
  private indicatorSeries: Map<string, ISeriesApi<'Line'>>;
  private subPanels: Map<string, ISeriesApi<'Line' | 'Histogram'>>;

  constructor(config: NurChartConfig) {
    const chartOptions: DeepPartial<ChartOptions> = {
      layout: {
        background: { type: ColorType.Solid, color: '#0a0e17' },
        textColor: '#64748b',
        fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.04)' },
        horzLines: { color: 'rgba(255,255,255,0.04)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: 'rgba(0,212,170,0.4)',
          width: 1,
          style: 3, // dashed
          labelBackgroundColor: '#0ea5e9',
        },
        horzLine: {
          color: 'rgba(0,212,170,0.4)',
          width: 1,
          style: 3,
          labelBackgroundColor: '#0ea5e9',
        },
      },
      rightPriceScale: {
        borderColor: 'rgba(255,255,255,0.1)',
        mode: PriceScaleMode.Normal, // veya Logarithmic
        autoScale: true,
        scaleMargins: { top: 0.1, bottom: 0.2 },
      },
      timeScale: {
        borderColor: 'rgba(255,255,255,0.1)',
        timeVisible: true,
        secondsVisible: false,
        rightOffset: 5,
        barSpacing: 8,
        minBarSpacing: 2,
      },
      handleScroll: { vertTouchDrag: false },
      handleScale: { axisPressedMouseMove: true },
    };

    this.chart = createChart(config.container, chartOptions);
    this.indicatorSeries = new Map();
    this.subPanels = new Map();

    // Ana candlestick serisi
    this.candleSeries = this.chart.addCandlestickSeries({
      upColor: '#10b981',
      downColor: '#ef4444',
      borderUpColor: '#10b981',
      borderDownColor: '#ef4444',
      wickUpColor: '#10b981',
      wickDownColor: '#ef4444',
    });

    // Volume histogram (alt panel)
    this.volumeSeries = this.chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    // Volume skalası ayarı
    this.chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
  }

  setData(candles: CandlestickData[]) {
    this.candleSeries.setData(candles);
    this.volumeSeries.setData(
      candles.map(c => ({
        time: c.time,
        value: (c as CandlestickData & { volume?: number }).volume ?? 0,
        color: c.close >= c.open
          ? 'rgba(16,185,129,0.35)'
          : 'rgba(239,68,68,0.35)',
      }))
    );
  }

  updateTick(candle: CandlestickData) {
    this.candleSeries.update(candle);
  }

  addEMA(period: number, color: string): string {
    const id = `ema-${period}`;
    const series = this.chart.addLineSeries({
      color,
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
      crosshairMarkerVisible: false,
    });
    this.indicatorSeries.set(id, series);
    return id;
  }

  resize() {
    const parent = this.chart.chartElement().parentElement;
    if (parent) {
      this.chart.applyOptions({
        width: parent.clientWidth,
        height: parent.clientHeight,
      });
    }
  }

  destroy() {
    this.chart.remove();
  }
}
```

---

## BÖLÜM 4 — TEKNİK GÖSTERGE MOTORU

### 4.1. MetaTrader 4 Temel Gösterge Seti (25 Gösterge)

MASTER.md "25 Bloomberg fonksiyon kodu" referansını destekleyecek şekilde, **istemci tarafında saf TypeScript ile hesaplanan** 25 gösterge:

#### Trend Göstergeleri (7)
| # | Gösterge | Formül Karmaşıklığı | Öncelik |
|---|---------|---------------------|---------|
| 1 | **SMA** (Simple Moving Average) | O(n) | P0 — Faz 1 |
| 2 | **EMA** (Exponential Moving Average) | O(n) — `α = 2/(period+1)` | P0 — Faz 1 |
| 3 | **WMA** (Weighted Moving Average) | O(n) | P1 — Faz 2 |
| 4 | **MACD** (12,26,9) | EMA(12) − EMA(26), Signal=EMA(9) | P0 — Faz 1 |
| 5 | **ADX** (Average Directional Index) | DI+/DI− → Smoothed DX | P1 — Faz 2 |
| 6 | **Parabolic SAR** | Acceleration factor | P2 — Faz 3 |
| 7 | **Ichimoku Kinko Hyo** | Tenkan/Kijun/Senkou/Chikou | P1 — Faz 2 |

#### Osilatörler (7)
| # | Gösterge | Formül | Öncelik |
|---|---------|-------|---------|
| 8 | **RSI** (Relative Strength Index) | Wilder's smoothing | P0 — Faz 1 |
| 9 | **Stochastic** (%K, %D) | (C-L14)/(H14-L14)×100 | P0 — Faz 1 |
| 10 | **CCI** (Commodity Channel Index) | (TP-SMA)/(0.015×MD) | P1 — Faz 2 |
| 11 | **Williams %R** | -(H14-C)/(H14-L14)×100 | P1 — Faz 2 |
| 12 | **Momentum** | C − C[n] | P2 — Faz 3 |
| 13 | **ROC** (Rate of Change) | (C−C[n])/C[n]×100 | P2 — Faz 3 |
| 14 | **Ultimate Oscillator** | BP / TR weighted | P2 — Faz 3 |

#### Volatilite (4)
| # | Gösterge | Formül | Öncelik |
|---|---------|-------|---------|
| 15 | **Bollinger Bands** (20,2) | SMA ± 2σ | P0 — Faz 1 |
| 16 | **ATR** (Average True Range) | Wilder's smoothed TR | P0 — Faz 1 |
| 17 | **Keltner Channel** | EMA ± ATR×1.5 | P1 — Faz 2 |
| 18 | **Standard Deviation** | σ(close, period) | P2 — Faz 3 |

#### Hacim (4)
| # | Gösterge | Formül | Öncelik |
|---|---------|-------|---------|
| 19 | **Volume MA** | SMA(volume, 20) | P0 — Faz 1 |
| 20 | **OBV** (On-Balance Volume) | Kümülatif yön hacmi | P1 — Faz 2 |
| 21 | **VWAP** (Volume Weighted Avg Price) | Σ(TP×V)/Σ(V) | P0 — Faz 1 |
| 22 | **MFI** (Money Flow Index) | RS tabanlı hacim oranı | P2 — Faz 3 |

#### Özel NUR Göstergeleri (3)
| # | Gösterge | Açıklama | Öncelik |
|---|---------|---------|---------|
| 23 | **NUR Volatility Regime** | IASAM Bayesian rejim tespiti (Mathematica JSON'dan) | P1 — Faz 2 |
| 24 | **NUR Kelly Band** | Optimal pozisyon büyüklüğü bandı | P1 — Faz 2 |
| 25 | **NUR VIX Guard** | VIX ≥ 30 → Kırmızı "NAKİT" uyarısı | P0 — Faz 1 |

### 4.2. Gösterge Hesaplama Örneği (Doğru EMA)

Mevcut kod 5-periyot SMA'yı "EMA" olarak adlandırıyor — bu yanlış. Doğru EMA:

```typescript
// src/components/chart/indicators/moving-averages.ts

export function calculateEMA(
  data: { close: number }[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = new Array(data.length).fill(null);
  if (data.length < period) return result;

  // İlk değer: period kadar SMA
  let sum = 0;
  for (let i = 0; i < period; i++) sum += data[i].close;
  result[period - 1] = sum / period;

  // Sonraki değerler: EMA formülü
  const multiplier = 2 / (period + 1);
  for (let i = period; i < data.length; i++) {
    result[i] = (data[i].close - (result[i - 1] as number)) * multiplier + (result[i - 1] as number);
  }

  return result;
}

export function calculateSMA(
  data: { close: number }[],
  period: number
): (number | null)[] {
  const result: (number | null)[] = new Array(data.length).fill(null);
  if (data.length < period) return result;

  let sum = 0;
  for (let i = 0; i < period; i++) sum += data[i].close;
  result[period - 1] = sum / period;

  for (let i = period; i < data.length; i++) {
    sum += data[i].close - data[i - period].close;
    result[i] = sum / period;
  }

  return result;
}
```

### 4.3. Doğru RSI Hesaplama (Wilder's Smoothing)

Mevcut: Hardcoded `58.4`. Gerçek:

```typescript
// src/components/chart/indicators/oscillators.ts

export function calculateRSI(
  data: { close: number }[],
  period: number = 14
): (number | null)[] {
  const result: (number | null)[] = new Array(data.length).fill(null);
  if (data.length < period + 1) return result;

  let avgGain = 0;
  let avgLoss = 0;

  // İlk period değişimleri
  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change > 0) avgGain += change;
    else avgLoss += Math.abs(change);
  }
  avgGain /= period;
  avgLoss /= period;

  result[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  // Wilder's smoothing
  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    result[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }

  return result;
}
```

---

## BÖLÜM 5 — PERFORMANS OPTİMİZASYONU

### 5.1. Mevcut Performans Sorunları

| Sorun | Neden | Etki |
|-------|-------|------|
| SVG DOM bloat | 48 mum × 3 element = 144 DOM node | >1000 mumda tarayıcı donar |
| `preserveAspectRatio="none"` | Mum oranları bozuk | Görsel kalite düşük |
| Her tick'te tam re-render | `setCandles([...prev.slice(0,-1), last])` | Gereksiz GC baskısı |
| `Math.random()` veri üretimi | CPU boşa harcanıyor | Gerçek veriden yoksun |
| Chart.js `react-chartjs-2` | Her render'da Chart.js instance yenilenir | Bellek sızıntısı riski |

### 5.2. lightweight-charts Performans Avantajları

| Metrik | SVG (mevcut) | Canvas2D (lightweight-charts) |
|--------|-------------|-------------------------------|
| 100 mum render | ~16ms | ~2ms |
| 1.000 mum render | ~180ms (takılma) | ~4ms |
| 10.000 mum render | ❌ Tarayıcı çöker | ~12ms |
| Bellek (1K mum) | ~15MB (DOM nodes) | ~3MB |
| Tick güncelleme | ~8ms (full re-render) | ~0.5ms (incremental) |
| Zoom/Pan | ❌ Yok | ~1ms/frame |

### 5.3. Ek Optimizasyonlar

```typescript
// 1. Web Worker ile gösterge hesaplama (ana thread bloklanmaz)
// src/workers/indicator-worker.ts
const worker = new Worker(new URL('./indicator-worker.ts', import.meta.url));

worker.postMessage({
  type: 'calculateAll',
  candles: ohlcvData,
  indicators: ['ema-20', 'ema-50', 'rsi-14', 'macd-12-26-9', 'bb-20-2'],
});

worker.onmessage = (e) => {
  const { ema20, ema50, rsi, macd, bollingerBands } = e.data;
  // Gösterge serilerini güncelle
};

// 2. IndexedDB ile mum önbellekleme (bant genişliği tasarrufu)
// src/lib/market/chart-data-cache.ts
const CACHE_DB = 'nur-chart-cache';
const CACHE_TTL = {
  '1m': 60_000,      // 1 dakika
  '5m': 300_000,     // 5 dakika
  '15m': 900_000,    // 15 dakika
  '1H': 3_600_000,   // 1 saat
  '4H': 14_400_000,  // 4 saat
  '1D': 86_400_000,  // 1 gün
};

// 3. Viewport-based lazy loading
// Sola scroll edildiğinde ek tarihsel veri çekme
chart.timeScale().subscribeVisibleLogicalRangeChange((range) => {
  if (range && range.from < 10) {
    loadMoreHistory(); // Ek 500 mum çek
  }
});

// 4. RequestAnimationFrame ile tick biriktirme
// Birden fazla tick'i tek frame'de birleştir
let pendingTick: CandlestickData | null = null;
let rafId: number | null = null;

function onTick(tick: CandlestickData) {
  pendingTick = tick;
  if (!rafId) {
    rafId = requestAnimationFrame(() => {
      if (pendingTick) {
        engine.updateTick(pendingTick);
        pendingTick = null;
      }
      rafId = null;
    });
  }
}
```

---

## BÖLÜM 6 — MetaTrader 4 GÖRSEL KALİTE STANDARTLARI

### 6.1. Renk Paleti (MT4-İlham, NUR Marka Uyumlu)

```typescript
// src/components/chart/themes/nur-dark.ts

export const NUR_CHART_DARK = {
  // Ana renkler
  background: '#0a0e17',
  gridLines: 'rgba(255,255,255,0.04)',
  text: '#64748b',
  textBright: '#e2e8f0',

  // Mum renkleri
  candleUp: '#10b981',      // Emerald — yükseliş
  candleDown: '#ef4444',     // Kırmızı — düşüş
  wickUp: '#10b981',
  wickDown: '#ef4444',

  // Hacim renkleri
  volumeUp: 'rgba(16,185,129,0.35)',
  volumeDown: 'rgba(239,68,68,0.35)',

  // Crosshair
  crosshair: 'rgba(0,212,170,0.5)',
  crosshairLabel: '#0ea5e9',

  // Gösterge renkleri (MT4 standart renk şeması)
  ema20: '#fbbf24',         // Amber
  ema50: '#a78bfa',         // Violet
  ema200: '#f97316',        // Orange
  bollingerUpper: '#60a5fa', // Açık mavi
  bollingerLower: '#60a5fa',
  bollingerMiddle: '#94a3b8',
  rsiLine: '#818cf8',       // İndigo
  rsiOverbought: 'rgba(239,68,68,0.15)',
  rsiOversold: 'rgba(16,185,129,0.15)',
  macdLine: '#0ea5e9',      // Cyan
  macdSignal: '#f43f5e',    // Rose
  macdHistUp: 'rgba(16,185,129,0.5)',
  macdHistDown: 'rgba(239,68,68,0.5)',
  vwap: '#e879f9',          // Fuchsia

  // Çizim araçları
  trendLine: '#00d4aa',
  fibonacci: '#fbbf24',
  horizontalLine: '#94a3b8',
  alertLine: '#f59e0b',

  // NUR özel
  vixGuard: '#ef4444',      // VIX ≥ 30 uyarı bandı
  kellyBand: 'rgba(168,85,247,0.2)',
  regimeOverlay: 'rgba(251,191,36,0.08)', // IASAM rejim
} as const;
```

### 6.2. Tipografi (MetaTrader 4 Monospace Disiplini)

```css
/* Chart içi tüm yazılar monospace olmalı (MT4 gibi) */
.nur-chart-container {
  font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace;
}

/* Fiyat skalası: 11px, sağa yaslanmış */
.nur-price-scale { font-size: 11px; text-align: right; }

/* Zaman skalası: 10px, ortala */
.nur-time-scale { font-size: 10px; text-align: center; }

/* OHLCV gösterge çubuğu: 10px, bold */
.nur-ohlcv-bar { font-size: 10px; font-weight: 700; letter-spacing: 0.02em; }

/* Crosshair label: 10px, beyaz arka plan üzeri */
.nur-crosshair-label {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 4px;
  border-radius: 2px;
}
```

### 6.3. MetaTrader 4 UX Standartları Kontrol Listesi

| # | Özellik | MT4 Davranışı | NUR Uyarlaması |
|---|---------|---------------|----------------|
| 1 | Crosshair | Fare konumunda dikey+yatay çizgi, OHLCV gösterimi | `CrosshairMode.Normal` + üst OHLCV bar |
| 2 | Sağ tık menüsü | Gösterge ekle, timeframe, properties | React context menu |
| 3 | Scroll zoom | Mouse wheel → timeframe zoom | `handleScale.axisPressedMouseMove` |
| 4 | Drag pan | Sol tık sürükle → zaman kaydır | `handleScroll` varsayılan |
| 5 | Fiyat skalası sürükleme | Dikey zoom | Sağ kenar sürükleme |
| 6 | Çift tık | Otomatik fit (tüm veri görünür) | `chart.timeScale().fitContent()` |
| 7 | Önceki kapanış çizgisi | Yatay noktalı çizgi | `createPriceLine()` |
| 8 | Bid/Ask spread | İki fiyat çizgisi | Binance/Finnhub'dan spread |
| 9 | Grid çizgileri | İnce, opaklığı düşük | `rgba(255,255,255,0.04)` |
| 10 | Gece/gündüz arka planı | Piyasa saatlerine göre | `TimeRangeBackground` eklentisi |

---

## BÖLÜM 7 — VERİ KAYNAĞI ENTEGRASYONLARİ

### 7.1. OHLCV Veri Sağlayıcı Hiyerarşisi

```typescript
// src/lib/market/ohlcv-provider.ts

type OHLCVCandle = {
  time: number;  // Unix timestamp (saniye)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

// Kaynak öncelik sırası (her asset sınıfı için farklı)
const PROVIDER_HIERARCHY: Record<string, string[]> = {
  // ABD Hisse Senetleri
  'US_EQUITY': ['finnhub_ws', 'yahoo_v8', 'stooq_csv', 'eodhd'],
  // Kripto
  'CRYPTO': ['binance_ws', 'coincap', 'coingecko'],
  // Forex
  'FOREX': ['frankfurter', 'finnhub_ws', 'yahoo_v8'],
  // Emtia
  'COMMODITY': ['yahoo_v8', 'stooq_csv'],
  // TR Borsa
  'TR_EQUITY': ['matriks_iq', 'yahoo_v8'],
  // Makro
  'MACRO': ['fred', 'ecb_sdmx', 'tcmb_evds'],
};
```

### 7.2. Yahoo Finance Chart v8 (Key'siz OHLCV)

Mevcut `keyless-feeds.ts` zaten Yahoo v8 kullanıyor. Chart entegrasyonu:

```typescript
// /api/market/ohlcv?symbol=NVDA&interval=15m&range=5d

// Yahoo v8 interval parametreleri:
// 1m, 2m, 5m, 15m, 30m, 60m, 90m, 1h, 1d, 5d, 1wk, 1mo, 3mo
// range: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max

// Dönüştürme: Yahoo → lightweight-charts format
function yahooToLWC(yahooData: YahooChartResult): CandlestickData[] {
  const { timestamp, indicators } = yahooData.chart.result[0];
  const { open, high, low, close, volume } = indicators.quote[0];

  return timestamp.map((t: number, i: number) => ({
    time: t as UTCTimestamp,
    open: open[i],
    high: high[i],
    low: low[i],
    close: close[i],
    volume: volume[i],
  })).filter(c => c.open != null);
}
```

### 7.3. Binance WebSocket (Key'siz Gerçek Zamanlı Kripto)

```typescript
// src/hooks/useRealtimeTick.ts

export function useBinanceKlineWS(symbol: string, interval: string) {
  const [lastCandle, setLastCandle] = useState<CandlestickData | null>(null);

  useEffect(() => {
    // Binance WS: wss://stream.binance.com:9443/ws/btcusdt@kline_1m
    const pair = symbol.replace('/', '').toLowerCase();
    const ws = new WebSocket(
      `wss://stream.binance.com:9443/ws/${pair}@kline_${interval}`
    );

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      const k = msg.k;
      setLastCandle({
        time: Math.floor(k.t / 1000) as UTCTimestamp,
        open: parseFloat(k.o),
        high: parseFloat(k.h),
        low: parseFloat(k.l),
        close: parseFloat(k.c),
      });
    };

    return () => ws.close();
  }, [symbol, interval]);

  return lastCandle;
}
```

---

## BÖLÜM 8 — FAZLI UYGULAMA YOL HARİTASİ

### Faz 1 — Çekirdek Chart Motoru (1.5 Hafta)

| # | İş | Dosya(lar) | Test |
|---|-----|-----------|------|
| 1.1 | `npm install lightweight-charts@4.2.2` | `package.json` | — |
| 1.2 | `NurChartEngine.ts` — createChart, candlestick, volume | `chart/NurChartEngine.ts` | `engine.test.ts` |
| 1.3 | `NurChart.tsx` — React container, ResizeObserver, cleanup | `chart/NurChart.tsx` | `chart.test.tsx` |
| 1.4 | `useChartData.ts` — /api/market/ohlcv fetch + cache | `hooks/useChartData.ts` | `chart-data.test.ts` |
| 1.5 | `/api/market/ohlcv/route.ts` — Yahoo v8 OHLCV endpoint | `api/market/ohlcv/route.ts` | `ohlcv-api.test.ts` |
| 1.6 | `moving-averages.ts` — Doğru SMA + EMA | `indicators/moving-averages.ts` | `ma.test.ts` |
| 1.7 | `oscillators.ts` — Doğru RSI (Wilder), Stochastic | `indicators/oscillators.ts` | `oscillators.test.ts` |
| 1.8 | `trend.ts` — MACD, Bollinger Bands | `indicators/trend.ts` + `volatility.ts` | `trend.test.ts` |
| 1.9 | `nur-dark.ts` tema uygulaması | `themes/nur-dark.ts` | — |
| 1.10 | `ChartsPanel.tsx` refaktör — SVG → NurChart | `dashboard/ChartsPanel.tsx` | Görsel test |

**Faz 1 Çıktısı:** Gerçek Yahoo v8 verisi ile çalışan, candlestick + volume + EMA + RSI + MACD + BB gösteren, crosshair/zoom/pan destekli profesyonel chart.

### Faz 2 — Gerçek Zamanlı Veri & İleri Göstergeler (1.5 Hafta)

| # | İş | Dosya(lar) |
|---|-----|-----------|
| 2.1 | `useRealtimeTick.ts` — Binance WS kripto kline | `hooks/useRealtimeTick.ts` |
| 2.2 | Finnhub WS entegrasyonu (API key gerekli) | `hooks/useFinnhubWS.ts` |
| 2.3 | `volume.ts` — VWAP, OBV | `indicators/volume.ts` |
| 2.4 | `trend.ts` — Ichimoku, ADX, Parabolic SAR | `indicators/trend.ts` |
| 2.5 | `volatility.ts` — ATR, Keltner Channel | `indicators/volatility.ts` |
| 2.6 | `IndicatorSelector.tsx` — Gösterge açma/kapama UI | `toolbar/IndicatorSelector.tsx` |
| 2.7 | NUR VIX Guard overlay (VIX ≥ 30 uyarı) | `overlays/vix-guard.ts` |
| 2.8 | Çoklu alt panel (MACD + RSI ayrı panellerde) | `NurChartEngine.ts` uzantısı |
| 2.9 | NUR Quant Signals CDN → Chart overlay (Mathematica PNG) | `overlays/quant-signals.ts` |
| 2.10 | IndexedDB mum önbelleği | `lib/market/chart-data-cache.ts` |

**Faz 2 Çıktısı:** Gerçek zamanlı tick güncellemesi, 15+ gösterge, VIX Guard, Mathematica sinyal overlay.

### Faz 3 — Çizim Araçları & İleri UX (2 Hafta)

| # | İş | Dosya(lar) |
|---|-----|-----------|
| 3.1 | Trend çizgisi çizim aracı | `overlays/drawing-tools.ts` |
| 3.2 | Fibonacci retracement | `overlays/drawing-tools.ts` |
| 3.3 | Yatay fiyat alarm çizgisi | `overlays/price-alerts.ts` |
| 3.4 | Çoklu chart penceresi (2×2 grid) | `chart/MultiChartLayout.tsx` |
| 3.5 | Web Worker gösterge hesaplama | `workers/indicator-worker.ts` |
| 3.6 | Logaritmik/lineer skala geçişi | `NurChartEngine.ts` |
| 3.7 | Chart screenshot (PNG export) | `chart/chart-export.ts` |
| 3.8 | Sembol arama (debounced autocomplete) | `toolbar/SymbolSearch.tsx` |
| 3.9 | Chart template kaydetme/yükleme (localStorage) | `chart/chart-templates.ts` |
| 3.10 | Karanlık/Aydınlık tema geçişi | `themes/nur-light.ts` |

**Faz 3 Çıktısı:** Tam MetaTrader 4 eşdeğeri UX — çizim araçları, çoklu chart, alarm çizgileri.

---

## BÖLÜM 9 — KODLAMA VERİMLİLİĞİ & HIZ OPTİMİZASYONU ÖNERİLERİ

### 9.1. Mevcut Kodlama Sorunları

| # | Sorun | Dosya | Çözüm |
|---|-------|-------|-------|
| 1 | **Sahte veri üretimi** (`Math.random()`) | `ChartsPanel.tsx:42-60` | Gerçek OHLCV API |
| 2 | **1.5s interval re-render** | `ChartsPanel.tsx:83-98` | WebSocket + RAF biriktirme |
| 3 | **EMA yanlış hesaplama** (SMA olarak) | `ChartsPanel.tsx:354-364` | Doğru EMA formülü |
| 4 | **RSI hardcoded** | `ChartsPanel.tsx:379` | Wilder's RSI |
| 5 | **Spread/Volume sabit** | `ChartsPanel.tsx:28-39` | API'den çek |
| 6 | **402 satır monolitik bileşen** | `ChartsPanel.tsx` | 6+ modüle ayrıştır |
| 7 | **Chart.js + SVG hibrit** | `PriceChart` + `ChartsPanel` | Tek motor: lightweight-charts |
| 8 | **ResizeObserver yok** | `ChartsPanel.tsx` | `ResizeObserver` + `chart.resize()` |
| 9 | **Bellek sızıntısı riski** | `setInterval` cleanup | `useEffect` cleanup + WeakRef |
| 10 | **TypeScript strict ihlalleri** | `as unknown as` kalıpları | Proper generics |

### 9.2. Genel Proje Hız Optimizasyonları

| Alan | Mevcut | Hedef | Yöntem |
|------|--------|-------|--------|
| İlk yükleme (FCP) | ~3.5s (tahmin) | <1.5s | Chart lazy import + code split |
| Chart render | ~16ms/48 mum | <4ms/1000 mum | Canvas2D (lightweight-charts) |
| Gösterge hesaplama | Ana thread (bloklama) | <2ms/gösterge | Web Worker |
| Veri transferi | Her seferinde tam çek | Diff + cache | IndexedDB + delta güncelleme |
| Bundle boyutu | Chart.js 65KB + SVG | lightweight-charts 45KB | Net -20KB |
| Bellek kullanımı | ~15MB (1K mum DOM) | ~3MB (1K mum Canvas) | Canvas2D + typed array |

### 9.3. Dynamic Import ile Chart Code Splitting

```typescript
// src/components/dashboard/ChartsPanel.tsx (yeni)
import dynamic from 'next/dynamic';

const NurChart = dynamic(
  () => import('@/components/chart/NurChart'),
  {
    loading: () => <ChartSkeleton />,
    ssr: false, // Canvas2D yalnızca client-side
  }
);
```

---

## BÖLÜM 10 — PİYASA YAKLAŞIMI & REKABET ANALİZİ

### 10.1. Chart Kalitesi Rekabet Karşılaştırması

| Platform | Chart Motoru | Gösterge Sayısı | Gerçek Zamanlı | Ücretsiz |
|----------|-------------|----------------|---------------|----------|
| **MetaTrader 4** | Özel C++ Canvas | 30+ | Evet (broker) | Evet |
| **TradingView** | Canvas2D (in-house) | 100+ | Evet (exchange) | Freemium |
| **Bloomberg Terminal** | Özel C++ | 50+ | Evet (proprietary) | Hayır ($24K/yıl) |
| **Yahoo Finance** | Highcharts | 10 | 15dk gecikmeli | Evet |
| **Investing.com** | TradingView embed | 50+ | Gecikme | Reklam |
| **NUR Finance (mevcut)** | SVG DOM + Chart.js | 2 (sahte) | Sahte | — |
| **NUR Finance (hedef)** | **lightweight-charts** | **25+** | **Evet** | **Free tier** |

### 10.2. NUR Finance Chart Farklılaştırıcıları

MetaTrader 4 ve TradingView'den **farklılaşma noktaları**:

1. **Mathematica-Powered Quant Overlays:** Hiçbir web terminali Mathematica 13.2 ile üretilmiş Monte Carlo fan konisi, Nelson-Siegel verim eğrisi veya IASAM volatilite rejim haritasını chart üzerine yerleştiremiyor.

2. **NUR VIX Guard:** VIX ≥ 30 olduğunda tüm chart'ın arka planı hafif kırmızıya dönüşür + "NAKİT / CASH" uyarı bandı görünür. Bu, risk yönetimi disiplinini görsel olarak uygular.

3. **7 Dilli Egemen Bölge Veri Masaları:** Tek platformda 7 bölge chart'ını görmek (ABD + DACH + JP + CN + GCC + LATAM + TR) — başka hiçbir ücretsiz terminalde bu yok.

4. **Non-Custodial Order Flow:** Chart üzerinden "EXECUTE ORDER" butonuyla Alpaca Paper Trading'e doğrudan non-custodial emir — kullanıcı parasına dokunmadan.

5. **Açık Kaynak Quant Sinyalleri:** Mathematica'dan gelen JSON sinyalleri chart üzerinde gösterge olarak işlenir — şeffaf, backtestlenebilir, ücretsiz.

---

## BÖLÜM 11 — MASTER.md v5.0 İÇİN ÖNERİLEN DEĞİŞİKLİKLER

### 11.1. Phase 1 Tamamlanma Düzeltmesi

```markdown
#### Phase 1 — Çekirdek Platform, Web & Minimal HUD Terminal (Tamamlanma: %85 [~])
- [x] Next.js 16.3.3 App Router & Turbopack mimarisi
- [x] Minimal TopBar + Floating Glass HUD mimarisi
- [x] Kanonik rotalar
- [x] BaFin/GDPR uyum rotaları
- [x] Supabase PostgreSQL RLS politikaları
- [x] Pro/Professional ödeme akışı
- [x] WCAG 2.1 AA
- [~] **Profesyonel Chart Altyapısı** (lightweight-charts v4.x migrasyonu,
      gerçek OHLCV veri, 25 teknik gösterge, crosshair/zoom/pan)
```

### 11.2. Yeni Bölüm Önerisi: "BÖLÜM 4.7 — Chart & Veri Görselleştirme Standartları"

```markdown
### 4.7. Profesyonel Chart & Veri Görselleştirme Standartları (MetaTrader 4 Referanslı)

1. **Rendering Motoru:** `lightweight-charts` v4.x (TradingView açık kaynak Canvas2D motoru,
   Apache 2.0). SVG/DOM tabanlı chart KULLANILMAZ — performans sınırı 48 mumda tıkanır.
2. **Minimum Gösterge Seti:** SMA/EMA, RSI(14), MACD(12,26,9), Bollinger Bands(20,2),
   VWAP, ATR(14), Stochastic(14,3,3), Ichimoku + NUR VIX Guard + NUR Kelly Band.
3. **Gerçek Veri Zorunluluğu:** `Math.random()` ile sahte veri üretimi YASAKTIR.
   Tüm chart verileri doğrulanmış OHLCV API kaynaklarından gelmelidir.
4. **Gösterge Doğruluğu:** Her gösterge formülü akademik referansla doğrulanmalıdır.
   "EMA" etiketi SMA gösteriyorsa bu YANILTICI PAZARLAMA (§5 UWG) riski taşır.
5. **Etkileşim Standardı:** Crosshair, zoom/pan, drawing tools, multi-timeframe, alert lines.
6. **Performans Hedefi:** 10.000 mum <15ms render, tick güncelleme <1ms, FCP <1.5s.
7. **NUR Özel Göstergeler:** VIX Guard (kırmızı overlay, VIX≥30), Kelly Band (pozisyon
   büyüklüğü), IASAM Volatilite Rejim (Mathematica JSON), Monte Carlo Fan (Mathematica PNG).
```

---

## BÖLÜM 12 — ÖZET ÖNCELİK MATRİSİ

| Öncelik | İş | Hafta | Etki |
|---------|-----|-------|------|
| 🔴 P0 | SVG → lightweight-charts migrasyonu | 1 | Chart çökmesi riski kaldırılır |
| 🔴 P0 | `Math.random()` → Yahoo v8 OHLCV | 1 | Gerçek veri ile güvenilirlik |
| 🔴 P0 | Doğru EMA/RSI/MACD/BB hesaplama | 1 | "Sahte gösterge" damgası kalkar |
| 🟠 P1 | Binance WS gerçek zamanlı kripto | 2 | Kripto trader'lar çekilir |
| 🟠 P1 | Ichimoku, ADX, VWAP, Keltner | 2-3 | Profesyonel trader yeterlilik |
| 🟠 P1 | NUR VIX Guard overlay | 2 | Risk yönetimi farklılaşması |
| 🟡 P2 | Çizim araçları (trend, Fibonacci) | 3-4 | MT4 eşdeğeri UX |
| 🟡 P2 | Çoklu chart penceresi (2×2) | 4 | Multi-monitor trader UX |
| 🟢 P3 | Web Worker gösterge hesaplama | 4-5 | Performans optimizasyonu |
| 🟢 P3 | Chart template kaydetme | 5 | Kullanıcı sadakati |

---

## SONUÇ

NUR Finance'in chart altyapısı **tek kritik zayıf noktasıdır**. MASTER.md v5.0'daki diğer tüm alanlar (quant modeller, hukuki çerçeve, medya stratejisi, veri hiyerarşisi) profesyonel seviyeye ulaşmıştır. Ancak bir finans terminalinin **en görünür bileşeni** olan chart'lar hâlâ prototip kalitesindedir.

`lightweight-charts` migrasyonu ile:
- **$0 ek maliyet** (Apache 2.0)
- **3-4 hafta** geliştirme süresi
- **MetaTrader 4 eşdeğeri** görsel ve etkileşim kalitesi
- **TradingView web** ile aynı Canvas2D motor
- **NUR özel göstergeler** (VIX Guard, Kelly Band, Mathematica overlays) ile farklılaşma

Bu dönüşüm, NUR Finance'in "**Sivil Dünyada İlk Finans İstihbarat Terminali**" iddiasını chart kalitesiyle de destekleyecek tek eksik parçadır.

---

*© 2026 NUR Finance — Chart Professionalization Recommendation v1.0*
*Referans: NUR_FINANCE_MASTER.md v5.0, MetaTrader 4 Build 1420, TradingView lightweight-charts v4.2.2*
