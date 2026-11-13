import { describe, it, expect } from "vitest";
import MediaProductionPanel, {
  BROADCAST_LANGUAGES,
} from "./MediaProductionPanel";
import {
  HEYGEN_AVATAR_REGISTRY,
  getDeskCoreAnchors,
  getRegionalModerators,
} from "@/lib/media/heygenAvatarRegistry";

describe("MediaProductionPanel Component & Architecture", () => {
  it("exports MediaProductionPanel as default export", () => {
    expect(MediaProductionPanel).toBeDefined();
    expect(typeof MediaProductionPanel).toBe("function");
  });

  it("configures exactly 8 official broadcast languages for multi-language dubbing", () => {
    expect(BROADCAST_LANGUAGES).toHaveLength(8);
    const codes = BROADCAST_LANGUAGES.map((l) => l.code);
    expect(codes).toEqual(["EN", "TR", "DE", "ZH", "JA", "AR", "ES", "HI"]);
  });

  it("integrates with the 5 Trading Desk Core Anchors from HEYGEN_AVATAR_REGISTRY", () => {
    const core = getDeskCoreAnchors();
    expect(core).toHaveLength(5);

    const names = core.map((a) => a.anchorName);
    expect(names).toContain("Umay Nur");
    expect(names).toContain("Victoria Ashworth");
    expect(names).toContain("Nadia Haddad");
    expect(names).toContain("Maya Rivera");
    expect(names).toContain("Katharina Vogt");
  });

  it("integrates with Regional Moderators including Defne Aras and Serena Blake", () => {
    const regional = getRegionalModerators();
    expect(regional.length).toBeGreaterThanOrEqual(7);

    const names = regional.map((a) => a.anchorName);
    expect(names).toContain("Defne Aras");
    expect(names).toContain("Serena Blake");
    expect(names).toContain("Éloïse Dupont");
    expect(names).toContain("Misaki Tanaka");
    expect(names).toContain("Mingyu Li");
    expect(names).toContain("Lucia Fernandez");
    expect(names).toContain("Rania Al-Sayed");
  });

  it("confirms Umay Nur is Chief Anchor with New York HQ studio location", () => {
    const umay = HEYGEN_AVATAR_REGISTRY["umay-nur"];
    expect(umay).toBeDefined();
    expect(umay.isGlobalChief).toBe(true);
    expect(umay.studioCity).toContain("New York");
  });
});
