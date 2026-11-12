/**
 * Pure-TS Multi-Jurisdiction Capital Gains & Tax-Loss Harvesting Optimizer (Vertical #2)
 * Educational / planning model only — not certified tax advice.
 */

export type TaxJurisdiction = "DE" | "US" | "TR";
export type AssetTaxClass = "EQUITY" | "ETF" | "CRYPTO" | "FIXED_INCOME";

export interface TaxLotInput {
  id: string;
  symbol: string;
  assetClass: AssetTaxClass;
  costBasis: number;
  currentValue: number;
  holdingDays: number;
  isDomesticExchange?: boolean;
}

export interface TaxOptimizerInput {
  jurisdiction: TaxJurisdiction;
  marginalIncomeRatePct: number;
  filingJointly?: boolean;
  priorLossCarryforward?: number;
  lots: TaxLotInput[];
}

export interface TaxHarvestCandidate {
  lotId: string;
  symbol: string;
  unrealizedLoss: number;
  estimatedTaxSavings: number;
  washSaleWarning: string;
}

export interface TaxOptimizerReport {
  jurisdiction: TaxJurisdiction;
  totalRealizableGains: number;
  totalUnrealizedLosses: number;
  exemptionsApplied: number;
  taxableBaseAfterHarvest: number;
  estimatedTaxWithoutHarvest: number;
  estimatedTaxWithHarvest: number;
  potentialTaxSaved: number;
  effectiveTaxRatePct: number;
  harvestCandidates: TaxHarvestCandidate[];
  jurisdictionNotes: string[];
}

function getEffectiveRateForLot(
  jurisdiction: TaxJurisdiction,
  lot: TaxLotInput,
  marginalRatePct: number,
): number {
  const clampedMarginal = Math.max(0, Math.min(55, marginalRatePct)) / 100;

  if (jurisdiction === "DE") {
    // Private crypto held > 365 days is tax-exempt under §23 EStG
    if (lot.assetClass === "CRYPTO" && lot.holdingDays > 365) return 0;
    // Crypto held <= 365 days taxed at personal income tax rate
    if (lot.assetClass === "CRYPTO") return clampedMarginal;
    // Equities / ETFs: 25% Abgeltungsteuer + 5.5% Solidaritätszuschlag = 26.375%
    return 0.26375;
  }

  if (jurisdiction === "US") {
    // Long-term >= 365d ~ 15% federal base tier; short-term = ordinary marginal rate
    if (lot.holdingDays >= 365) {
      return marginalRatePct >= 40 ? 0.2 : 0.15;
    }
    return clampedMarginal;
  }

  // TR: BIST equities held are generally 0% withholding for individual investors; crypto 0% current capital gains; fixed income ~10%
  if (lot.assetClass === "EQUITY" && lot.isDomesticExchange !== false) return 0;
  if (lot.assetClass === "CRYPTO") return 0;
  if (lot.assetClass === "FIXED_INCOME") return 0.1;
  return Math.min(0.4, clampedMarginal);
}

/**
 * Evaluates net capital gains, statutory allowances, and tax-loss harvesting opportunities.
 */
export function calculateTaxOptimization(input: TaxOptimizerInput): TaxOptimizerReport {
  const jurisdictionNotes: string[] = [];
  let gains = 0;
  let losses = 0;
  let deductibleLosses = 0;
  let weightedTaxWithoutHarvest = 0;
  const harvestCandidates: TaxHarvestCandidate[] = [];

  for (const lot of input.lots) {
    const pnl = lot.currentValue - lot.costBasis;
    const rate = getEffectiveRateForLot(input.jurisdiction, lot, input.marginalIncomeRatePct);

    if (pnl > 0) {
      gains += pnl;
      weightedTaxWithoutHarvest += pnl * rate;
    } else if (pnl < 0) {
      const lossAbs = Math.abs(pnl);
      losses += lossAbs;
      // Only suggest harvesting if the loss lot actually sits in a taxable bucket (rate > 0).
      // E.g. DE private crypto held > 365 days (§23 EStG, rate === 0) is tax-exempt & non-deductible.
      if (rate > 0) {
        deductibleLosses += lossAbs;
        harvestCandidates.push({
          lotId: lot.id,
          symbol: lot.symbol,
          unrealizedLoss: Number(lossAbs.toFixed(2)),
          estimatedTaxSavings: Number((lossAbs * rate).toFixed(2)),
          washSaleWarning:
            input.jurisdiction === "US"
              ? "US IRS 30-günlü wash-sale kuralına dikkat edin (benzer varlığı ±30 gün içinde geri almayın)."
              : input.jurisdiction === "DE"
                ? "Almanya Verlustverrechnungstopf kuralları: hisse zararları yalnızca hisse kârlarıyla mahsup edilir."
                : "Mevcut zararlar ilgili yıl beyanında mahsup edilebilirliğini mali müşavirinizle teyit edin.",
        });
      }
    }
  }

  const sparerAllowance =
    input.jurisdiction === "DE"
      ? input.filingJointly
        ? 2000
        : 1000
      : input.jurisdiction === "US"
        ? 0
        : 0;

  const priorLoss = Math.max(0, input.priorLossCarryforward ?? 0);
  const effectiveAvgRate = gains > 0 ? weightedTaxWithoutHarvest / gains : 0;

  const grossAfterExemption = Math.max(0, gains - sparerAllowance - priorLoss);
  const taxWithoutHarvest = Number((grossAfterExemption * effectiveAvgRate).toFixed(2));

  const postHarvestBase = Math.max(0, grossAfterExemption - deductibleLosses);
  const taxWithHarvest = Number((postHarvestBase * effectiveAvgRate).toFixed(2));
  const saved = Number(Math.max(0, taxWithoutHarvest - taxWithHarvest).toFixed(2));

  if (input.jurisdiction === "DE") {
    jurisdictionNotes.push(
      `Abgeltungsteuer %26.375 (SolZ dahil) ve €${sparerAllowance.toLocaleString()} Sparer-Pauschbetrag uygulandı.`,
      "365 günden uzun tutulan kripto varlıklar §23 EStG kapsamında %0 vergi diliminde değerlendirildi.",
    );
  } else if (input.jurisdiction === "US") {
    jurisdictionNotes.push(
      "Uzun vadeli pozisyonlar (>=365 gün) %15-%20 LTCG, kısa vadeli pozisyonlar gelir vergisi oranıyla modellendi.",
      "Sermaye kayıpları yılda $3.000'a kadar olağan gelirden düşülebilir.",
    );
  } else {
    jurisdictionNotes.push(
      "BIST yerli hisse senedi kazançları bireysel yatırımcı için %0 stopaj varsayımıyla hesaplandı.",
      "Yurt dışı hisse & Eurobond beyan sınırları dönemsel GİB tarifelerine göre teyit edilmelidir.",
    );
  }

  return {
    jurisdiction: input.jurisdiction,
    totalRealizableGains: Number(gains.toFixed(2)),
    totalUnrealizedLosses: Number(losses.toFixed(2)),
    exemptionsApplied: sparerAllowance + priorLoss,
    taxableBaseAfterHarvest: Number(postHarvestBase.toFixed(2)),
    estimatedTaxWithoutHarvest: taxWithoutHarvest,
    estimatedTaxWithHarvest: taxWithHarvest,
    potentialTaxSaved: saved,
    effectiveTaxRatePct: gains > 0 ? Number(((taxWithHarvest / gains) * 100).toFixed(2)) : 0,
    harvestCandidates: harvestCandidates.sort((a, b) => b.estimatedTaxSavings - a.estimatedTaxSavings),
    jurisdictionNotes,
  };
}

