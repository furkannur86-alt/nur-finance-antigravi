import { describe, it, expect } from "vitest";
import {
  auditPortfolioExchangeExposure,
  evaluateExchangeSecurityScore,
  scanPhishingUrl,
} from "./retailShield";

describe("NUR Cyber Defense Hybrid — Retail Security Shield", () => {
  it("scores hardened hardware FIDO2 setup as FORTRESS (A+)", () => {
    const res = evaluateExchangeSecurityScore({
      hardwareFido2Enforced: true,
      antiPhishingCodeSet: true,
      withdrawalAddressWhitelist: true,
      apiKeysReadOnlyAndIpBound: true,
      coldWalletAllocationPct: 85,
      uniquePasswordManagerUsed: true,
      dedicatedFinanceEmailAlias: true,
      sessionTimeoutUnder30Min: true,
    });

    expect(res.score).toBe(100);
    expect(res.grade).toBe("A+");
    expect(res.riskTier).toBe("FORTRESS");
    expect(res.remediationSteps).toHaveLength(0);
  });

  it("detects typosquatting, punycode, and HTTP phishing URLs while clearing official hosts", () => {
    const official = scanPhishingUrl("https://www.binance.com/en");
    expect(official.verdict).toBe("SAFE_VERIFIED");

    const typo = scanPhishingUrl("https://binanse-login.xyz/auth");
    expect(typo.verdict).toBe("HIGH_PHISHING_RISK");
    expect(typo.riskScore).toBeGreaterThanOrEqual(50);

    const puny = scanPhishingUrl("http://xn--bince-rsa.com");
    expect(puny.verdict).toBe("HIGH_PHISHING_RISK");
    expect(puny.findings.length).toBeGreaterThanOrEqual(2);
  });

  it("flags excessive CEX concentration when >35% sits on a single venue", () => {
    const audit = auditPortfolioExchangeExposure([
      { venue: "Offshore CEX", type: "CEX", allocationPct: 65, proofOfReservesVerified: false },
      { venue: "Ledger Cold", type: "HARDWARE_SELF_CUSTODY", allocationPct: 20, proofOfReservesVerified: true },
    ]);

    expect(audit.maxSingleCexPct).toBe(65);
    expect(audit.concentrationRiskScore).toBeGreaterThan(70);
    expect(audit.warnings.length).toBeGreaterThanOrEqual(2);
  });
});

