import { describe, it, expect } from "vitest";
import {
  HEYGEN_AVATAR_REGISTRY,
  getAvatarProfile,
  getDeskCoreAnchors,
  getRegionalModerators,
} from "./heygenAvatarRegistry";

describe("HeyGen Avatar & Character Registry", () => {
  it("establishes Umay Nur as the sole Global Chief Anchor", () => {
    const umay = HEYGEN_AVATAR_REGISTRY["umay-nur"];
    expect(umay).toBeDefined();
    expect(umay.anchorName).toBe("Umay Nur");
    expect(umay.isGlobalChief).toBe(true);
    expect(umay.individualChannel).toBe("@NURUmayNur");
    expect(umay.signatureStyle).toContain("Krem/fildişi bespoke takım");

    // Verify no other character carries "Umay" in their name
    const otherUmays = Object.values(HEYGEN_AVATAR_REGISTRY).filter(
      (a) => a.id !== "umay-nur" && a.anchorName.toLowerCase().includes("umay"),
    );
    expect(otherUmays.length).toBe(0);
  });

  it("registers exactly 5 Trading Desk Core anchors", () => {
    const core = getDeskCoreAnchors();
    expect(core.length).toBe(5);
    const names = core.map((a) => a.anchorName);
    expect(names).toContain("Umay Nur");
    expect(names).toContain("Victoria Ashworth");
    expect(names).toContain("Nadia Haddad");
    expect(names).toContain("Maya Rivera");
    expect(names).toContain("Katharina Vogt");
  });

  it("registers all 8 regional moderators including Defne Aras, Serena Blake, and Ananya Sharma", () => {
    const regional = getRegionalModerators();
    expect(regional.length).toBe(8);
    const names = regional.map((a) => a.anchorName);
    expect(names).toContain("Defne Aras");
    expect(names).toContain("Serena Blake");
    expect(names).toContain("Misaki Tanaka");
    expect(names).toContain("Mingyu Li");
    expect(names).toContain("Ananya Sharma");
    expect(names).toContain("Lucia Fernandez");
  });

  it("resolves avatar profiles by city matching with safe fallback to Umay Nur", () => {
    const londonAnchor = getAvatarProfile("London");
    expect(londonAnchor.anchorName).toBe("Victoria Ashworth");

    const frankfurtAnchor = getAvatarProfile("Frankfurt");
    expect(frankfurtAnchor.anchorName).toBe("Katharina Vogt");

    const unknownAnchor = getAvatarProfile("Atlantis");
    expect(unknownAnchor.anchorName).toBe("Umay Nur");
  });
});

