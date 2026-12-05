import { describe, it, expect } from "vitest";
import {
  ALL_PHYSICAL_POLYGONS,
  GLOBAL_EXCHANGE_SCHEDULES,
  SESSION_STYLES,
  getAllLiveExchangeSessions,
  getWeekdayPreviewDate,
} from "./marketSessions";

describe("Global Exchange Session Engine & Physical World Map", () => {
  it("classifies EU OPEN, US PRE-MARKET, and Asia CLOSED/AFTER at Wed 13:15 UTC", () => {
    const wed1315 = getWeekdayPreviewDate(13); // 13:15 UTC on Wed 2026-12-09
    const sessions = getAllLiveExchangeSessions(wed1315);
    const byId = new Map(sessions.map((s) => [s.id, s]));

    // 13:15 UTC = 13:15 London (OPEN), 14:15 Frankfurt (OPEN), 16:15 Istanbul (OPEN)
    expect(byId.get("lse")?.phase).toBe("OPEN");
    expect(byId.get("xetra")?.phase).toBe("OPEN");
    expect(byId.get("bist")?.phase).toBe("OPEN");

    // 13:15 UTC = 08:15 EST New York (PRE_MARKET: 04:00 - 09:30)
    expect(byId.get("nyse")?.phase).toBe("PRE_MARKET");

    // 13:15 UTC = 22:15 Tokyo (CLOSED)
    expect(byId.get("tse")?.phase).toBe("CLOSED");
  });

  it("classifies US OPEN and Frankfurt/London AFTER-HOURS at Wed 16:45 UTC", () => {
    const wed1645 = new Date(Date.UTC(2026, 11, 9, 16, 45, 0));
    const sessions = getAllLiveExchangeSessions(wed1645);
    const byId = new Map(sessions.map((s) => [s.id, s]));

    // 16:45 UTC = 11:45 EST New York (OPEN)
    expect(byId.get("nyse")?.phase).toBe("OPEN");
    // 16:45 UTC = 16:45 London (AFTER_HOURS: 16:30 - 17:30)
    expect(byId.get("lse")?.phase).toBe("AFTER_HOURS");
    // 16:45 UTC = 17:45 Frankfurt (AFTER_HOURS: 17:30 - 20:00)
    expect(byId.get("xetra")?.phase).toBe("AFTER_HOURS");
  });

  it("marks Mon-Fri exchanges CLOSED on Saturday while keeping distinct colors for all 4 phases", () => {
    const satNoon = new Date(Date.UTC(2026, 11, 5, 12, 0, 0)); // Saturday
    const sessions = getAllLiveExchangeSessions(satNoon);
    expect(sessions.every((s) => s.phase === "CLOSED")).toBe(true);

    const uniqueHexes = new Set(Object.values(SESSION_STYLES).map((s) => s.hex));
    expect(uniqueHexes.size).toBe(4);
  });

  it("maps every tracked exchange countryCode to an actual physical world polygon", () => {
    const polyCodes = new Set(ALL_PHYSICAL_POLYGONS.map((p) => p.code));
    for (const ex of GLOBAL_EXCHANGE_SCHEDULES) {
      expect(polyCodes.has(ex.countryCode)).toBe(true);
    }
  });
});
