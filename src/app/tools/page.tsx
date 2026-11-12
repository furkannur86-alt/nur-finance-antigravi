"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import EagleCrest from "@/components/ui/EagleCrest";
import ComplianceBanner from "@/components/compliance/ComplianceBanner";
import {
  calculateTaxOptimization,
  type AssetTaxClass,
  type TaxJurisdiction,
  type TaxLotInput,
} from "@/lib/tools/taxCalculatorEngine";
import { simulateRetirementPlan } from "@/lib/tools/retirementPlannerEngine";

const MONTE_CARLO_PATHS = 2000;

const INITIAL_LOTS: TaxLotInput[] = [
  { id: "lot-1", symbol: "NVDA", assetClass: "EQUITY", costBasis: 12000, currentValue: 21500, holdingDays: 240 },
  { id: "lot-2", symbol: "BTC", assetClass: "CRYPTO", costBasis: 9000, currentValue: 14500, holdingDays: 430 },
  { id: "lot-3", symbol: "BAYN.DE", assetClass: "EQUITY", costBasis: 6500, currentValue: 4100, holdingDays: 190 },
  { id: "lot-4", symbol: "THYAO", assetClass: "EQUITY", costBasis: 8000, currentValue: 11200, holdingDays: 310, isDomesticExchange: true },
];

function parseSafeNumber(raw: string, fallback = 0, min?: number, max?: number): number {
  if (raw.trim() === "") return fallback;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;
  let value = parsed;
  if (min !== undefined) value = Math.max(min, value);
  if (max !== undefined) value = Math.min(max, value);
  return value;
}

function escapeCsvCell(cell: string | number): string {
  const str = String(cell);
  const needsQuote = /[",\r\n]/.test(str);
  const safe = typeof cell === "string" && /^[=+\t\r@]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return needsQuote || safe !== str ? `"${escaped}"` : escaped;
}

function downloadCsvFile(filename: string, rows: Array<Array<string | number>>) {
  const csvContent = rows.map((row) => row.map(escapeCsvCell).join(",")).join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function FreeFinancialToolsPage() {
  const [activeTool, setActiveTool] = useState<"tax" | "retirement">("tax");

  // Tax Optimizer State (#2)
  const [jurisdiction, setJurisdiction] = useState<TaxJurisdiction>("DE");
  const [marginalRate, setMarginalRate] = useState(42);
  const [filingJointly, setFilingJointly] = useState(false);
  const [priorLoss, setPriorLoss] = useState(0);
  const [lots, setLots] = useState<TaxLotInput[]>(INITIAL_LOTS);
  const [newSymbol, setNewSymbol] = useState("TSLA");
  const [newClass, setNewClass] = useState<AssetTaxClass>("EQUITY");
  const [newCost, setNewCost] = useState(5000);
  const [newValue, setNewValue] = useState(3800);
  const [newDays, setNewDays] = useState(140);

  // Retirement Planner State (#5)
  const [currentAge, setCurrentAge] = useState(32);
  const [retirementAge, setRetirementAge] = useState(60);
  const [lifeExpectancy, setLifeExpectancy] = useState(90);
  const [currentPortfolio, setCurrentPortfolio] = useState(45000);
  const [monthlySave, setMonthlySave] = useState(1200);
  const [monthlySpend, setMonthlySpend] = useState(3400);
  const [annualReturn, setAnnualReturn] = useState(7.5);
  const [annualVol, setAnnualVol] = useState(14.0);
  const [inflation, setInflation] = useState(2.3);

  const taxReport = useMemo(
    () =>
      calculateTaxOptimization({
        jurisdiction,
        marginalIncomeRatePct: marginalRate,
        filingJointly,
        priorLossCarryforward: priorLoss,
        lots,
      }),
    [jurisdiction, marginalRate, filingJointly, priorLoss, lots]
  );

  const retirementReport = useMemo(
    () =>
      simulateRetirementPlan({
        currentAge,
        retirementAge,
        lifeExpectancyAge: lifeExpectancy,
        currentPortfolio,
        monthlyContribution: monthlySave,
        monthlyRetirementSpend: monthlySpend,
        expectedAnnualReturnPct: annualReturn,
        annualVolatilityPct: annualVol,
        annualInflationPct: inflation,
        simulations: MONTE_CARLO_PATHS,
      }),
    [
      currentAge,
      retirementAge,
      lifeExpectancy,
      currentPortfolio,
      monthlySave,
      monthlySpend,
      annualReturn,
      annualVol,
      inflation,
    ]
  );

  const handleAddLot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol.trim()) return;
    setLots((prev) => [
      ...prev,
      {
        id: `lot-${Date.now()}`,
        symbol: newSymbol.trim().toUpperCase(),
        assetClass: newClass,
        costBasis: Math.max(0, Number.isFinite(newCost) ? newCost : 0),
        currentValue: Math.max(0, Number.isFinite(newValue) ? newValue : 0),
        holdingDays: Math.max(1, Number.isFinite(newDays) ? newDays : 1),
      },
    ]);
  };

  const handleExportTaxCsv = () => {
    const rows: Array<Array<string | number>> = [
      ["NUR Finance Tax Optimizer Summary (Educational Only - Not Tax Advice)"],
      ["Jurisdiction", taxReport.jurisdiction],
      ["Total Realizable Gains", taxReport.totalRealizableGains],
      ["Total Unrealized Losses", taxReport.totalUnrealizedLosses],
      ["Exemptions Applied", taxReport.exemptionsApplied],
      ["Estimated Tax Without Harvest", taxReport.estimatedTaxWithoutHarvest],
      ["Estimated Tax With Harvest", taxReport.estimatedTaxWithHarvest],
      ["Potential Tax Saved", taxReport.potentialTaxSaved],
      ["Effective Tax Rate (%)", taxReport.effectiveTaxRatePct],
      [],
      ["Lots", "Asset Class", "Holding Days", "Cost Basis", "Current Value", "PnL"],
      ...lots.map((l) => [
        l.symbol,
        l.assetClass,
        l.holdingDays,
        l.costBasis,
        l.currentValue,
        Number((l.currentValue - l.costBasis).toFixed(2)),
      ]),
    ];

    if (taxReport.harvestCandidates.length > 0) {
      rows.push([], ["Harvest Candidate", "Unrealized Loss", "Estimated Tax Savings", "Notice"]);
      for (const c of taxReport.harvestCandidates) {
        rows.push([c.symbol, c.unrealizedLoss, c.estimatedTaxSavings, c.washSaleWarning]);
      }
    }

    downloadCsvFile(`nur-tax-summary-${taxReport.jurisdiction.toLowerCase()}.csv`, rows);
  };

  const handleExportRetirementCsv = () => {
    const rows: Array<Array<string | number>> = [
      ["NUR Finance Retirement Monte Carlo Simulation", `${MONTE_CARLO_PATHS} Paths`],
      ["Current Age", currentAge],
      ["Retirement Age", retirementAge],
      ["Life Expectancy Age", lifeExpectancy],
      ["Success Probability (%)", retirementReport.successProbabilityPct],
      ["Ruin Probability (%)", retirementReport.ruinProbabilityPct],
      ["Median Wealth At Retirement (P50)", retirementReport.medianWealthAtRetirement],
      ["Median Ending Wealth (P50)", retirementReport.medianEndingWealth],
      ["P10 Ending Wealth", retirementReport.p10EndingWealth],
      ["P90 Ending Wealth", retirementReport.p90EndingWealth],
      ["Trinity Status", retirementReport.trinityStatus],
      ["Recommended Monthly Save For 90%", retirementReport.recommendedMonthlySaveFor90Pct],
      [],
      ["Age", "P10 Wealth", "P50 Wealth", "P90 Wealth"],
      ...retirementReport.yearlyTrajectory.map((pt) => [pt.age, pt.p10, pt.p50, pt.p90]),
    ];

    downloadCsvFile("nur-retirement-monte-carlo.csv", rows);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-[#eef0f6] flex flex-col font-sans">
      <header className="border-b border-white/10 bg-[#080c15]/95 backdrop-blur px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-wider text-sm">
            <EagleCrest size={26} />
            <span>NUR FINANCE</span>
          </Link>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            FREE GROWTH TOOLS
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <Link href="/cyber-defense" className="px-2.5 py-1 rounded border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10">
            🛡️ Cyber Defense
          </Link>
          <Link href="/terminal" className="px-3 py-1 rounded bg-[#00c896] text-black font-bold">
            🚀 Terminal&apos;i Aç
          </Link>
        </div>
      </header>

      <ComplianceBanner compact defaultDismissed={false} />

      <main className="max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6 flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Ücretsiz Yatırımcı Hesaplama &amp; Simülasyon Araçları
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Kayıt veya kredi kartı gerekmeden tarayıcınızda anında çalışan kantitatif vergi &amp; emeklilik motorları.
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-[#0e1320] p-1 rounded-lg border border-white/10 font-mono text-xs">
            <button
              type="button"
              onClick={() => setActiveTool("tax")}
              className={`px-3 py-1.5 rounded font-bold transition ${
                activeTool === "tax" ? "bg-cyan-500 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              🧾 Vergi &amp; Tax-Loss Optimizer
            </button>
            <button
              type="button"
              onClick={() => setActiveTool("retirement")}
              className={`px-3 py-1.5 rounded font-bold transition ${
                activeTool === "retirement" ? "bg-emerald-400 text-black" : "text-slate-400 hover:text-white"
              }`}
            >
              🏖️ Emeklilik Monte Carlo
            </button>
          </div>
        </div>

        {activeTool === "tax" ? (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-4 bg-[#0b101b] border border-white/10 rounded-xl p-4">
              <h2 className="text-sm font-bold font-mono text-cyan-300">1. VERGİ BÖLGESİ &amp; POZİSYON EKLE</h2>

              <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                {(["DE", "US", "TR"] as TaxJurisdiction[]).map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setJurisdiction(j)}
                    className={`py-2 rounded border font-bold ${
                      jurisdiction === j
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-800 bg-slate-900 text-slate-400"
                    }`}
                  >
                    {j === "DE" ? "🇩🇪 Almanya" : j === "US" ? "🇺🇸 ABD (IRS)" : "🇹🇷 Türkiye"}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-400 block">Marjinal Gelir Vergisi (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={55}
                    value={marginalRate}
                    onChange={(e) => setMarginalRate(parseSafeNumber(e.target.value, 0, 0, 55))}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Geçmiş Yıl Zarar Mahsubu</span>
                  <input
                    type="number"
                    min={0}
                    value={priorLoss}
                    onChange={(e) => setPriorLoss(parseSafeNumber(e.target.value, 0, 0))}
                    className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
              </div>

              {jurisdiction === "DE" && (
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filingJointly}
                    onChange={(e) => setFilingJointly(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>Ortak Beyan (Zusammenveranlagung — €2,000 Sparer-Pauschbetrag)</span>
                </label>
              )}

              <form onSubmit={handleAddLot} className="pt-3 border-t border-white/10 space-y-2.5 text-xs">
                <div className="font-mono text-[11px] font-bold text-slate-300">Yeni Lot Ekle</div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={newSymbol}
                    onChange={(e) => setNewSymbol(e.target.value)}
                    placeholder="Sembol (AAPL)"
                    className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono uppercase"
                  />
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value as AssetTaxClass)}
                    className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  >
                    <option value="EQUITY">Hisse Senedi</option>
                    <option value="ETF">ETF / Fon</option>
                    <option value="CRYPTO">Kripto</option>
                    <option value="FIXED_INCOME">Tahvil / Bono</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={newCost}
                    onChange={(e) => setNewCost(parseSafeNumber(e.target.value, 0, 0))}
                    placeholder="Maliyet"
                    className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                  <input
                    type="number"
                    min={0}
                    value={newValue}
                    onChange={(e) => setNewValue(parseSafeNumber(e.target.value, 0, 0))}
                    placeholder="Güncel Değer"
                    className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                  <input
                    type="number"
                    min={1}
                    value={newDays}
                    onChange={(e) => setNewDays(parseSafeNumber(e.target.value, 1, 1))}
                    placeholder="Gün"
                    className="px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-1.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 font-bold hover:bg-cyan-500/30"
                >
                  + Pozisyonu Listeye Ekle
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">REALİZE KÂR</div>
                  <div className="text-lg font-bold text-white">{taxReport.totalRealizableGains.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">TAHMİNİ VERGİ</div>
                  <div className="text-lg font-bold text-amber-300">{taxReport.estimatedTaxWithHarvest.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                  <div className="text-[10px] text-emerald-300">VERGİ TASARRUFU</div>
                  <div className="text-lg font-bold text-emerald-400">+{taxReport.potentialTaxSaved.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">EFEKTİF ORAN</div>
                  <div className="text-lg font-bold text-cyan-300">%{taxReport.effectiveTaxRatePct}</div>
                </div>
              </div>

              <div className="bg-[#0b101b] border border-white/10 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold font-mono text-slate-300">POZİSYONLAR ({lots.length})</div>
                  <button
                    type="button"
                    onClick={handleExportTaxCsv}
                    className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-mono font-bold text-cyan-200 hover:bg-cyan-500/25 cursor-pointer"
                  >
                    📥 CSV İndir (Tax Summary)
                  </button>
                </div>
                <div className="divide-y divide-white/5 text-xs font-mono">
                  {lots.map((l) => {
                    const pnl = l.currentValue - l.costBasis;
                    return (
                      <div key={l.id} className="py-2 flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-white">{l.symbol}</span>{" "}
                          <span className="text-[10px] text-slate-400">
                            {l.assetClass} • {l.holdingDays}g
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={pnl >= 0 ? "text-emerald-400" : "text-red-400"}>
                            {pnl >= 0 ? "+" : ""}
                            {pnl.toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => setLots((prev) => prev.filter((x) => x.id !== l.id))}
                            className="text-slate-500 hover:text-red-400 text-[11px]"
                          >
                            Sil
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {taxReport.harvestCandidates.length > 0 && (
                <div className="bg-amber-950/20 border border-amber-500/30 rounded-xl p-4 space-y-2 text-xs">
                  <div className="font-bold font-mono text-amber-300">
                    💡 TAX-LOSS HARVESTING FIRSATLARI ({taxReport.harvestCandidates.length})
                  </div>
                  {taxReport.harvestCandidates.map((c) => (
                    <div key={c.lotId} className="p-2.5 rounded bg-black/40 border border-amber-500/20">
                      <div className="flex items-center justify-between font-mono font-bold">
                        <span>{c.symbol} (Zarar: -{c.unrealizedLoss.toLocaleString()})</span>
                        <span className="text-emerald-400">Tasarruf ≈ {c.estimatedTaxSavings.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{c.washSaleWarning}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-[11px] text-slate-400 bg-slate-900/50 border border-white/5 rounded-lg p-3 space-y-1">
                {taxReport.jurisdictionNotes.map((n, i) => (
                  <div key={i}>• {n}</div>
                ))}
                <div className="text-[10px] text-slate-500 pt-1">
                  Uyarı (§2 StBerG): Eğitim ve senaryo modelleme amaçlıdır; bağlayıcı vergi danışmanlığı değildir.
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 bg-[#0b101b] border border-white/10 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold font-mono text-emerald-300">MONTE CARLO PARAMETRELERİ</h2>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 font-bold">
                  2,000 Paths
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-slate-400 block">Şimdiki Yaş</span>
                  <input
                    type="number"
                    min={18}
                    max={95}
                    value={currentAge}
                    onChange={(e) => setCurrentAge(parseSafeNumber(e.target.value, 18, 18, 95))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Emeklilik Yaşı</span>
                  <input
                    type="number"
                    min={18}
                    max={105}
                    value={retirementAge}
                    onChange={(e) => setRetirementAge(parseSafeNumber(e.target.value, currentAge, 18, 105))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Ömür Hedefi</span>
                  <input
                    type="number"
                    min={30}
                    max={115}
                    value={lifeExpectancy}
                    onChange={(e) => setLifeExpectancy(parseSafeNumber(e.target.value, currentAge + 10, 30, 115))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
              </div>
              {retirementAge >= lifeExpectancy && (
                <div className="p-2 rounded bg-amber-950/30 border border-amber-500/30 text-[11px] text-amber-300 font-mono">
                  Emeklilik yaşı ömür hedefine eşit veya büyük; simülasyon birikim ufku sonu ({lifeExpectancy} yaş) medyanını raporlar.
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-slate-400 block">Mevcut Portföy (€/$)</span>
                  <input
                    type="number"
                    min={0}
                    value={currentPortfolio}
                    onChange={(e) => setCurrentPortfolio(parseSafeNumber(e.target.value, 0, 0))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Aylık Tasarruf</span>
                  <input
                    type="number"
                    min={0}
                    value={monthlySave}
                    onChange={(e) => setMonthlySave(parseSafeNumber(e.target.value, 0, 0))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Emeklilik Aylık Harcama</span>
                  <input
                    type="number"
                    min={0}
                    value={monthlySpend}
                    onChange={(e) => setMonthlySpend(parseSafeNumber(e.target.value, 0, 0))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Yıllık Beklenen Getiri (%)</span>
                  <input
                    type="number"
                    step="0.1"
                    min={-20}
                    max={40}
                    value={annualReturn}
                    onChange={(e) => setAnnualReturn(parseSafeNumber(e.target.value, 0, -20, 40))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Yıllık Volatilite (%)</span>
                  <input
                    type="number"
                    step="0.5"
                    min={1}
                    max={80}
                    value={annualVol}
                    onChange={(e) => setAnnualVol(parseSafeNumber(e.target.value, 1, 1, 80))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-400 block">Yıllık Enflasyon (%)</span>
                  <input
                    type="number"
                    step="0.1"
                    min={-5}
                    max={50}
                    value={inflation}
                    onChange={(e) => setInflation(parseSafeNumber(e.target.value, 0, -5, 50))}
                    className="w-full px-2 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="p-3 rounded-xl bg-[#0b101b] border border-emerald-500/30">
                  <div className="text-[10px] text-slate-400">BAŞARI OLASILIĞI</div>
                  <div className={`text-xl font-bold ${retirementReport.successProbabilityPct >= 80 ? "text-emerald-400" : "text-amber-300"}`}>
                    %{retirementReport.successProbabilityPct}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">EMEKLİLİK MEDYAN (P50)</div>
                  <div className="text-lg font-bold text-white">{retirementReport.medianWealthAtRetirement.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">KÖTÜ SENARYO (P10)</div>
                  <div className="text-lg font-bold text-amber-300">{retirementReport.p10EndingWealth.toLocaleString()}</div>
                </div>
                <div className="p-3 rounded-xl bg-[#0b101b] border border-white/10">
                  <div className="text-[10px] text-slate-400">TRİNİTY DURUMU</div>
                  <div className="text-xs font-bold text-cyan-300 mt-1">{retirementReport.trinityStatus}</div>
                </div>
              </div>

              <div className="bg-[#0b101b] border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="font-bold text-slate-300">REEL SERVET YÖRÜNGESİ (2,000 PATHS • P90 / P50 / P10)</span>
                  <button
                    type="button"
                    onClick={handleExportRetirementCsv}
                    className="px-2.5 py-1 rounded bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    📥 CSV İndir (Simulation)
                  </button>
                </div>
                <div className="space-y-1.5 font-mono text-[11px] max-h-64 overflow-y-auto pr-1">
                  {retirementReport.yearlyTrajectory
                    .filter((_, idx) => idx % 5 === 0 || idx === retirementReport.yearlyTrajectory.length - 1)
                    .map((pt) => {
                      const barWidth = Math.min(
                        100,
                        Math.round((pt.p50 / Math.max(1, retirementReport.p90EndingWealth, retirementReport.medianWealthAtRetirement)) * 100)
                      );
                      return (
                        <div key={pt.age} className="grid grid-cols-12 items-center gap-2">
                          <span className="col-span-2 text-slate-400">Yaş {pt.age}</span>
                          <div className="col-span-6 h-2.5 rounded bg-slate-900 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400" style={{ width: `${barWidth}%` }} />
                          </div>
                          <span className="col-span-4 text-right text-white">
                            {pt.p50.toLocaleString()}
                          </span>
                        </div>
                      );
                    })}
                </div>
                {retirementReport.successProbabilityPct < 90 && (
                  <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-mono">
                    %90 başarı hedefi için önerilen aylık birikim: <strong>{retirementReport.recommendedMonthlySaveFor90Pct.toLocaleString()}</strong>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

