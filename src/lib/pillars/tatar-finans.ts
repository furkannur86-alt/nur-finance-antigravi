/**
 * NUR FINANCE — TATAR FINANS™ (+EV CONVERSION ENGINE)
 * Proprietary Behavioral Quant Funnel (IP-2):
 * Converts negative expected value (-EV) speculative bets into
 * positive expected value (+EV) compounding quant allocations.
 * Formula: E[X] = sum(x_i * p_i) vs Compound Wealth V(t) = P * (1 + r)^t
 */

export interface SpeculativeBetInput {
  stakeTry: number;             // Amount intended to gamble / speculate
  claimedOdds: number;          // e.g. 2.50 or 5.00
  estimatedWinProbability: number; // e.g. 0.35 (35%)
  frequencyPerMonth: number;    // e.g. 8 times / month
}

export interface EVConversionResult {
  stakeTry: number;
  betExpectedValueTry: number;    // E[X] = (Stake * (Odds - 1) * p) - (Stake * (1 - p))
  isPositiveEV: boolean;
  expectedAnnualLossTry: number;
  // +EV Quant Compounding Alternative (e.g. S&P 500 / BIST 30 Quant Trend @ 14% CAGR)
  compoundHorizonYears: number[];
  quantCompoundValuesTry: Record<number, number>; // Year -> Value
  opportunityCostTry: number;
  dopamineQuantMessage: string;
}

export function convertSpeculativeToQuant(
  input: SpeculativeBetInput,
  quantCAGR = 0.15
): EVConversionResult {
  const { stakeTry, claimedOdds, estimatedWinProbability, frequencyPerMonth } = input;
  const p = Math.max(0, Math.min(1, estimatedWinProbability));
  const q = 1 - p;

  // Single bet EV
  const potentialProfit = stakeTry * (claimedOdds - 1);
  const betEV = potentialProfit * p - stakeTry * q;
  const isPositiveEV = betEV > 0;

  // Annual loss from negative expected value
  const betsPerYear = frequencyPerMonth * 12;
  const expectedAnnualLoss = !isPositiveEV ? Math.abs(betEV) * betsPerYear : 0;

  // Monthly investment diverted into quant engine
  const monthlyCapital = stakeTry * frequencyPerMonth;

  // Compound wealth: Future Value of Monthly Annuity FV = PMT * [ (1 + r/12)^(12*t) - 1 ] / (r/12)
  const monthlyRate = quantCAGR / 12;
  const horizons = [1, 3, 5, 10, 20];
  const quantCompoundValues: Record<number, number> = {};

  for (const yr of horizons) {
    const months = yr * 12;
    const fv = (monthlyCapital * ((1 + monthlyRate) ** months - 1)) / monthlyRate;
    quantCompoundValues[yr] = Math.round(fv);
  }

  const tenYearCompound = quantCompoundValues[10];
  const tenYearGamblingLoss = expectedAnnualLoss * 10;
  const opportunityCost = tenYearCompound + tenYearGamblingLoss;

  const dopamineQuantMessage = !isPositiveEV
    ? `⚠️ Tatar Finans Matematiksel Analizi: Girdiğiniz bahis -EV (Beklenen Getiri: ${betEV.toFixed(2)} TL / işlem). Bu sermayeyi aylık ${monthlyCapital.toLocaleString()} TL olarak %15 CAGR kuant trend stratejisine yönlendirdiğinizde 10 yıl sonra servetiniz ${tenYearCompound.toLocaleString()} TL olur. Toplam fırsat maliyetiniz: ${opportunityCost.toLocaleString()} TL.`
    : `✅ Bu işlem pozitif beklenen değere (+EV: +${betEV.toFixed(2)} TL) sahiptir. Kelly fraksiyonu ile boyutlandırınız.`;

  return {
    stakeTry,
    betExpectedValueTry: Number(betEV.toFixed(2)),
    isPositiveEV,
    expectedAnnualLossTry: Math.round(expectedAnnualLoss),
    compoundHorizonYears: horizons,
    quantCompoundValuesTry: quantCompoundValues,
    opportunityCostTry: Math.round(opportunityCost),
    dopamineQuantMessage,
  };
}

