import {
  ColorType,
  CrosshairMode,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type SeriesMarker,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import {
  calculateBollingerBands,
  calculateEMA,
  calculateRSI,
  calculateVWAP,
  sanitizeOhlcvBars,
  type OhlcvBar,
} from "@/lib/quant/chart-indicators";

export type ChartMode = "CANDLE" | "LINE" | "AREA";

export interface ChartIndicatorConfig {
  showEMA20: boolean;
  showEMA50: boolean;
  showBollinger: boolean;
  showVWAP: boolean;
  showVolume: boolean;
  showRSI: boolean;
}

export interface ChartEventMarker {
  time: number;
  label: string;
  color?: string;
}

export interface ChartSummarySnapshot {
  latestClose: number;
  latestRSI: number | null;
  latestEMA20: number | null;
  latestEMA50: number | null;
  latestVWAP: number | null;
  barCount: number;
}

/**
 * Canvas2D financial chart engine powered by lightweight-charts v4.2.2 (MT4-grade).
 * Replaces legacy SVG DOM bars with GPU-composited Canvas2D + real technical series.
 */
export class NurChartEngine {
  private chart: IChartApi | null = null;
  private candleSeries: ISeriesApi<"Candlestick"> | null = null;
  private lineSeries: ISeriesApi<"Line"> | null = null;
  private areaSeries: ISeriesApi<"Area"> | null = null;
  private volumeSeries: ISeriesApi<"Histogram"> | null = null;
  private ema20Series: ISeriesApi<"Line"> | null = null;
  private ema50Series: ISeriesApi<"Line"> | null = null;
  private vwapSeries: ISeriesApi<"Line"> | null = null;
  private bbUpperSeries: ISeriesApi<"Line"> | null = null;
  private bbLowerSeries: ISeriesApi<"Line"> | null = null;
  private rsiSeries: ISeriesApi<"Line"> | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private container: HTMLElement | null = null;

  private lastBars: OhlcvBar[] = [];
  private lastMode: ChartMode = "CANDLE";
  private lastMarkers: ChartEventMarker[] = [];

  mount(container: HTMLElement, mode: ChartMode = "CANDLE"): void {
    this.unmount();
    this.container = container;
    this.lastMode = mode;

    const width = Math.max(240, container.clientWidth || 640);
    const height = Math.max(180, container.clientHeight || 360);

    const chart = createChart(container, {
      width,
      height,
      layout: {
        background: { type: ColorType.Solid, color: "#050914" },
        textColor: "#94a3b8",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: "rgba(30, 41, 59, 0.55)" },
        horzLines: { color: "rgba(30, 41, 59, 0.55)" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: "rgba(0, 200, 150, 0.45)", labelBackgroundColor: "#0f172a" },
        horzLine: { color: "rgba(0, 200, 150, 0.45)", labelBackgroundColor: "#0f172a" },
      },
      rightPriceScale: {
        borderColor: "rgba(51, 65, 85, 0.7)",
        scaleMargins: { top: 0.08, bottom: 0.24 },
      },
      timeScale: {
        borderColor: "rgba(51, 65, 85, 0.7)",
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: { mouseWheel: true, pressedMouseMove: true },
      handleScale: { mouseWheel: true, pinch: true, axisPressedMouseMove: true },
    });

    this.chart = chart;
    this.createMainSeries(mode);

    this.volumeSeries = chart.addHistogramSeries({
      priceFormat: { type: "volume" },
      priceScaleId: "volume",
      color: "rgba(16, 185, 129, 0.35)",
    });
    chart.priceScale("volume").applyOptions({
      scaleMargins: { top: 0.78, bottom: 0 },
    });

    this.ema20Series = chart.addLineSeries({
      color: "#f59e0b",
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    this.ema50Series = chart.addLineSeries({
      color: "#38bdf8",
      lineWidth: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    this.vwapSeries = chart.addLineSeries({
      color: "#c084fc",
      lineWidth: 1,
      lineStyle: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    this.bbUpperSeries = chart.addLineSeries({
      color: "rgba(148, 163, 184, 0.45)",
      lineWidth: 1,
      lineStyle: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    this.bbLowerSeries = chart.addLineSeries({
      color: "rgba(148, 163, 184, 0.45)",
      lineWidth: 1,
      lineStyle: 1,
      priceLineVisible: false,
      lastValueVisible: false,
    });
    this.rsiSeries = chart.addLineSeries({
      color: "#00c896",
      lineWidth: 1,
      priceScaleId: "rsi",
      priceLineVisible: false,
      lastValueVisible: true,
    });
    chart.priceScale("rsi").applyOptions({
      scaleMargins: { top: 0.82, bottom: 0.02 },
    });

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.floor(entry.contentRect.width);
        const h = Math.floor(entry.contentRect.height);
        if (w > 20 && h > 20 && this.chart) {
          this.chart.applyOptions({ width: w, height: h });
        }
      }
    });
    this.resizeObserver.observe(container);
  }

  private createMainSeries(mode: ChartMode): void {
    if (!this.chart) return;
    if (this.candleSeries) {
      this.chart.removeSeries(this.candleSeries);
      this.candleSeries = null;
    }
    if (this.lineSeries) {
      this.chart.removeSeries(this.lineSeries);
      this.lineSeries = null;
    }
    if (this.areaSeries) {
      this.chart.removeSeries(this.areaSeries);
      this.areaSeries = null;
    }

    if (mode === "CANDLE") {
      this.candleSeries = this.chart.addCandlestickSeries({
        upColor: "#00c896",
        downColor: "#ef4444",
        borderUpColor: "#00c896",
        borderDownColor: "#ef4444",
        wickUpColor: "#00c896",
        wickDownColor: "#ef4444",
      });
    } else if (mode === "LINE") {
      this.lineSeries = this.chart.addLineSeries({
        color: "#00c896",
        lineWidth: 2,
      });
    } else {
      this.areaSeries = this.chart.addAreaSeries({
        lineColor: "#00c896",
        topColor: "rgba(0, 200, 150, 0.35)",
        bottomColor: "rgba(0, 200, 150, 0.02)",
        lineWidth: 2,
      });
    }
    this.lastMode = mode;
  }

  setMode(mode: ChartMode, indicators: ChartIndicatorConfig): ChartSummarySnapshot | null {
    if (!this.chart) return null;
    if (mode !== this.lastMode) {
      this.createMainSeries(mode);
    }
    return this.setData(this.lastBars, indicators, this.lastMarkers);
  }

  setData(
    rawBars: OhlcvBar[],
    indicators: ChartIndicatorConfig,
    markers: ChartEventMarker[] = [],
  ): ChartSummarySnapshot {
    const bars = sanitizeOhlcvBars(rawBars);
    this.lastBars = bars;
    this.lastMarkers = markers;

    const toTime = (t: number): UTCTimestamp => t as UTCTimestamp;

    if (this.candleSeries) {
      this.candleSeries.setData(
        bars.map((b) => ({
          time: toTime(b.time),
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
        })),
      );
    }
    if (this.lineSeries) {
      this.lineSeries.setData(bars.map((b) => ({ time: toTime(b.time), value: b.close })));
    }
    if (this.areaSeries) {
      this.areaSeries.setData(bars.map((b) => ({ time: toTime(b.time), value: b.close })));
    }

    // Attach geo-financial shock markers onto whichever primary series is mounted
    const mainSeries = this.candleSeries || this.lineSeries || this.areaSeries;
    if (mainSeries && bars.length > 0) {
      const formattedMarkers: SeriesMarker<Time>[] = markers
        .map((m) => {
          // Snap marker to nearest bar timestamp so lightweight-charts places it cleanly
          let nearest = bars[bars.length - 1].time;
          let bestDiff = Number.POSITIVE_INFINITY;
          for (const b of bars) {
            const diff = Math.abs(b.time - m.time);
            if (diff < bestDiff) {
              bestDiff = diff;
              nearest = b.time;
            }
          }
          return {
            time: toTime(nearest),
            position: "aboveBar" as const,
            color: m.color || "#f59e0b",
            shape: "arrowDown" as const,
            text: m.label,
          };
        })
        .sort((a, b) => Number(a.time) - Number(b.time));
      mainSeries.setMarkers(formattedMarkers);
    }

    if (this.volumeSeries) {
      this.volumeSeries.setData(
        indicators.showVolume
          ? bars.map((b) => ({
              time: toTime(b.time),
              value: b.volume,
              color: b.close >= b.open ? "rgba(0, 200, 150, 0.32)" : "rgba(239, 68, 68, 0.32)",
            }))
          : [],
      );
    }

    const ema20 = indicators.showEMA20 ? calculateEMA(bars, 20) : [];
    const ema50 = indicators.showEMA50 ? calculateEMA(bars, 50) : [];
    const vwap = indicators.showVWAP ? calculateVWAP(bars) : [];
    const bb = indicators.showBollinger ? calculateBollingerBands(bars, 20, 2) : [];
    const rsi = indicators.showRSI ? calculateRSI(bars, 14) : [];

    this.ema20Series?.setData(ema20.map((p) => ({ time: toTime(p.time), value: p.value })));
    this.ema50Series?.setData(ema50.map((p) => ({ time: toTime(p.time), value: p.value })));
    this.vwapSeries?.setData(vwap.map((p) => ({ time: toTime(p.time), value: p.value })));
    this.bbUpperSeries?.setData(bb.map((p) => ({ time: toTime(p.time), value: p.upper })));
    this.bbLowerSeries?.setData(bb.map((p) => ({ time: toTime(p.time), value: p.lower })));
    this.rsiSeries?.setData(rsi.map((p) => ({ time: toTime(p.time), value: p.value })));

    this.chart?.timeScale().fitContent();

    // Always compute latest real RSI/EMA stats for telemetry header even if overlay series hidden
    const trueRsi = calculateRSI(bars, 14);
    const trueEma20 = calculateEMA(bars, 20);
    const trueEma50 = calculateEMA(bars, 50);
    const trueVwap = calculateVWAP(bars);

    return {
      latestClose: bars[bars.length - 1]?.close ?? 0,
      latestRSI: trueRsi[trueRsi.length - 1]?.value ?? null,
      latestEMA20: trueEma20[trueEma20.length - 1]?.value ?? null,
      latestEMA50: trueEma50[trueEma50.length - 1]?.value ?? null,
      latestVWAP: trueVwap[trueVwap.length - 1]?.value ?? null,
      barCount: bars.length,
    };
  }

  fitContent(): void {
    this.chart?.timeScale().fitContent();
  }

  unmount(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.chart) {
      this.chart.remove();
      this.chart = null;
    }
    this.candleSeries = null;
    this.lineSeries = null;
    this.areaSeries = null;
    this.volumeSeries = null;
    this.ema20Series = null;
    this.ema50Series = null;
    this.vwapSeries = null;
    this.bbUpperSeries = null;
    this.bbLowerSeries = null;
    this.rsiSeries = null;
    this.container = null;
  }
}

