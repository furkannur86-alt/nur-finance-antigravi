/**
 * NUR Finance — Canonical v8.1 Tier Entitlement & Checkout Security Verification Script
 *
 * Replaces obsolete legacy Bloomberg/Reuters 12-month gate checks with
 * NUR_FINANCE_MASTER.md v8.1 SSOT `tierCatalog.ts` assertions:
 * 1. Canonical 6-tier resolution & legacy aliases ("free" -> "observer", "professional" -> "quant_pro").
 * 2. EU Geo-Blocking Reg. (EU) 2018/302 uniform EEA EUR pricing & zero PPP arbitrage on B2B tiers.
 * 3. Panel entitlement gate ("core" vs "pro" vs "all").
 */

import assert from "node:assert/strict";
import {
  getSelfServeCheckoutAmount,
  isPanelUnlockedForTier,
  resolveTierId,
} from "../src/lib/config/tierCatalog";

function verifyV81AccessControl() {
  console.log("Running NUR Finance v8.1 SSOT Entitlement Verification...\n");

  // 1. Canonical 6-tier resolution
  assert.equal(resolveTierId("free"), "observer");
  assert.equal(resolveTierId("professional"), "quant_pro");
  assert.equal(resolveTierId("quant_pro"), "quant_pro");
  assert.equal(resolveTierId("institutional"), "institutional");

  // 2. Uniform EEA pricing & B2B anti-arbitrage
  assert.deepEqual(getSelfServeCheckoutAmount("quant_pro", "year", "zone2_eea_eur"), {
    currency: "eur",
    unitAmountCents: 118800,
    mode: "subscription",
  });
  assert.deepEqual(getSelfServeCheckoutAmount("institutional", "year", "zone5_mass_ppp"), {
    currency: "eur",
    unitAmountCents: 429000,
    mode: "subscription",
  });

  // 3. Panel entitlement hierarchy
  assert.equal(isPanelUnlockedForTier("geopolitics", "observer"), true);
  assert.equal(isPanelUnlockedForTier("backtest", "observer"), false);
  assert.equal(isPanelUnlockedForTier("backtest", "pro"), true);
  assert.equal(isPanelUnlockedForTier("forensic-quant", "pro"), false);
  assert.equal(isPanelUnlockedForTier("forensic-quant", "quant_pro"), true);

  console.log("All NUR Finance v8.1 access control rules verified cleanly.");
}

verifyV81AccessControl();
