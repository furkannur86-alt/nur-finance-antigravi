import { describe, it, expect } from "vitest";
import {
  getAllChannels,
  getChannelsByLanguage,
  getChannelsByWave,
  getIndividualChannel,
  getMainChannels,
  MAIN_CHANNELS,
  INDIVIDUAL_CHANNELS,
} from "./channelNetworkConfig";

describe("channelNetworkConfig", () => {
  it("has exactly 28 channels total (15 main + 13 individual)", () => {
    expect(MAIN_CHANNELS.length).toBe(15);
    expect(INDIVIDUAL_CHANNELS.length).toBe(13);
    expect(getAllChannels().length).toBe(28);
  });

  it("all main channels have type 'main' and individual channels have type 'individual'", () => {
    for (const ch of MAIN_CHANNELS) {
      expect(ch.type).toBe("main");
    }
    for (const ch of INDIVIDUAL_CHANNELS) {
      expect(ch.type).toBe("individual");
    }
  });

  it("every channel has a unique id", () => {
    const ids = getAllChannels().map((ch) => ch.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("getChannelsByLanguage returns correct channels for Turkish", () => {
    const trChannels = getChannelsByLanguage("TR");
    expect(trChannels.length).toBeGreaterThanOrEqual(2);
    for (const ch of trChannels) {
      expect(ch.language).toBe("TR");
    }
  });

  it("getChannelsByWave returns Wave 1 (07:00) channels including all main channels", () => {
    const wave1 = getChannelsByWave("07:00");
    const mainWave1 = wave1.filter((ch) => ch.type === "main");
    expect(mainWave1.length).toBe(15);
  });

  it("getChannelsByWave returns Wave 2 (07:15) channels including all individual channels", () => {
    const wave2 = getChannelsByWave("07:15");
    const indWave2 = wave2.filter((ch) => ch.type === "individual");
    expect(indWave2.length).toBe(13);
  });

  it("getIndividualChannel returns the correct channel for umay-nur", () => {
    const ch = getIndividualChannel("umay-nur");
    expect(ch).toBeDefined();
    expect(ch!.handle).toBe("@NURUmayNur");
    expect(ch!.hostIds).toContain("umay-nur");
  });

  it("getIndividualChannel returns undefined for non-existent anchor", () => {
    expect(getIndividualChannel("nonexistent-anchor")).toBeUndefined();
  });

  it("every individual channel references exactly one host", () => {
    for (const ch of INDIVIDUAL_CHANNELS) {
      expect(ch.hostIds.length).toBe(1);
    }
  });

  it("getMainChannels returns 15 channels", () => {
    expect(getMainChannels().length).toBe(15);
  });
});
