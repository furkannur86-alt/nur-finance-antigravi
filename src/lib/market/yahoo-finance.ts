import { ChartDataPoint, MarketQuote } from "@/types";
import {
  fetchKeylessYahooHistory,
  fetchKeylessYahooQuotes,
} from "@/lib/market/keyless-feeds";

export interface HistoricalBar {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  adjusted_close?: number;
  volume: number;
}

export async function fetchQuotes(symbols: string[]): Promise<MarketQuote[]> {
  return fetchKeylessYahooQuotes(symbols);
}

export async function fetchHistory(
  symbol: string,
  range: string = "3mo",
  interval: string = "1d"
): Promise<HistoricalBar[]> {
  return fetchKeylessYahooHistory(symbol, range, interval);
}

export function historyToChartData(bars: HistoricalBar[]): ChartDataPoint[] {
  return bars
    .filter((b) => b.close > 0)
    .map((b) => ({
      label: new Date(b.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Math.round(b.close * 100) / 100,
    }));
}
