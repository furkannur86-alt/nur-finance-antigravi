import { describe, it, expect } from "vitest";
import EarningsCalendarPanel from "../EarningsCalendarPanel";
import type { EarningsCalendarPanelProps, EarningsEntry } from "../EarningsCalendarPanel";

describe("EarningsCalendarPanel", () => {
  it("exports a default function component", () => {
    expect(typeof EarningsCalendarPanel).toBe("function");
  });

  it("accepts correct prop types without type errors", () => {
    const props: EarningsCalendarPanelProps = { className: "test-class" };
    expect(props.className).toBe("test-class");
  });

  it("accepts optional className as undefined", () => {
    const props: EarningsCalendarPanelProps = {};
    expect(props.className).toBeUndefined();
  });

  it("EarningsEntry type has all required fields", () => {
    const entry: EarningsEntry = {
      ticker: "AAPL",
      name: "Apple Inc.",
      date: "2026-11-20",
      time: "AMC",
      epsEstimate: 2.35,
      epsActual: 2.40,
      revEstimate: 95.2e9,
      revActual: 96.0e9,
      sector: "Technology",
      marketCap: "mega",
      history: [{ quarter: "Q3'26", estimate: 1.43, actual: 1.46 }],
    };
    expect(entry.ticker).toBe("AAPL");
    expect(entry.time).toBe("AMC");
    expect(entry.marketCap).toBe("mega");
    expect(entry.history).toHaveLength(1);
  });

  it("EarningsEntry supports null actuals for pending earnings", () => {
    const entry: EarningsEntry = {
      ticker: "NVDA",
      name: "NVIDIA Corp.",
      date: "2026-11-22",
      time: "AMC",
      epsEstimate: 0.82,
      epsActual: null,
      revEstimate: 38.1e9,
      revActual: null,
      sector: "Technology",
      marketCap: "mega",
      history: [],
    };
    expect(entry.epsActual).toBeNull();
    expect(entry.revActual).toBeNull();
  });

  it("supports BMO time value", () => {
    const entry: EarningsEntry = {
      ticker: "JPM",
      name: "JPMorgan",
      date: "2026-11-15",
      time: "BMO",
      epsEstimate: 4.01,
      epsActual: 4.33,
      revEstimate: 42.5e9,
      revActual: 43.1e9,
      sector: "Financials",
      marketCap: "mega",
      history: [],
    };
    expect(entry.time).toBe("BMO");
  });

  it("supports all market cap sizes", () => {
    const caps: EarningsEntry["marketCap"][] = ["mega", "large", "mid", "small"];
    for (const cap of caps) {
      expect(typeof cap).toBe("string");
    }
    expect(caps).toHaveLength(4);
  });
});
