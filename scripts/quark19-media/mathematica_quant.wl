(* NUR FINANCE — MATHEMATICA 13.2 INSTITUTIONAL OPEN QUANT SIGNALS ENGINE
   Reads public market close arrays & Treasury yields from JSON and exports:
   1. monte_carlo_spx.png     — 30-day Geometric Brownian Motion fan (5th / 50th / 95th)
   2. correlation_heatmap.png — 5x5 multi-asset log-return correlation MatrixPlot
   3. yield_curve.png         — Nelson-Siegel Sovereign Yield Curve Fit
   4. open_quant_signals.json — Structured JSON for <50ms Web & R2 CDN serving
*)

inputPath = Environment["NUR_QUANT_INPUT"];
outMcPath = Environment["NUR_OUT_MC"];
outCorrPath = Environment["NUR_OUT_CORR"];
outYcPath = Environment["NUR_OUT_YC"];
outJsonPath = Environment["NUR_OUT_JSON"];

args = $ScriptCommandLine;
If[(inputPath === $Failed || inputPath === "") && Length[args] >= 4,
  inputPath = args[[2]];
  outMcPath = args[[3]];
  outCorrPath = args[[4]];
  If[Length[args] >= 5, outYcPath = args[[5]]];
  If[Length[args] >= 6, outJsonPath = args[[6]]];
];

If[inputPath === $Failed || inputPath === "" || outMcPath === $Failed || outCorrPath === $Failed,
  Print["Usage: set NUR_QUANT_INPUT, NUR_OUT_MC, NUR_OUT_CORR[, NUR_OUT_YC, NUR_OUT_JSON]"];
  Exit[1];
];

raw = Import[inputPath, "RawJSON"];
spxLast = N[raw["spxLast"]];
annMu = N[raw["spxDrift"]];
annVol = N[Max[0.05, raw["spxVol"]]];
assetLabels = raw["labels"];
returnSeries = Map[N, raw["returns"]];
yieldPoints = If[KeyExistsQ[raw, "yieldPoints"], Map[N, raw["yieldPoints"]], {{0.25, 4.35}, {5.0, 4.12}, {10.0, 4.28}, {30.0, 4.52}}];

darkBg = RGBColor[0.024, 0.035, 0.067];
panelBg = RGBColor[0.055, 0.082, 0.149];
emerald = RGBColor[0.0, 0.784, 0.588];
cyan = RGBColor[0.22, 0.74, 0.97];
amber = RGBColor[0.96, 0.65, 0.14];
redCol = RGBColor[0.94, 0.27, 0.27];

(* 1. Monte Carlo GBM Simulation (160 paths over 30 trading days) *)
SeedRandom[20261111];
days = 30;
dt = 1.0 / 252.0;
nPaths = 160;
paths = Table[
  FoldList[#1 * Exp[(annMu - 0.5 * annVol^2) * dt + annVol * Sqrt[dt] * #2] &,
    spxLast,
    RandomVariate[NormalDistribution[0, 1], days]
  ],
  {nPaths}
];

cols = Transpose[paths];
q05 = Map[Quantile[#, 0.05] &, cols];
q50 = Map[Quantile[#, 0.50] &, cols];
q95 = Map[Quantile[#, 0.95] &, cols];
samplePaths = Take[paths, UpTo[28]];

mcPlot = ListLinePlot[
  Join[samplePaths, {q95, q50, q05}],
  PlotStyle -> Join[
    Table[Directive[Opacity[0.16], Thickness[0.002], cyan], {Length[samplePaths]}],
    {
      Directive[Thickness[0.005], Dashed, amber],
      Directive[Thickness[0.007], emerald],
      Directive[Thickness[0.005], Dashed, redCol]
    }
  ],
  Background -> darkBg,
  Frame -> True,
  FrameStyle -> Directive[GrayLevel[0.65], 14],
  GridLines -> Automatic,
  GridLinesStyle -> Directive[GrayLevel[0.2], Dotted],
  ImageSize -> {1000, 620},
  PlotLabel -> Style[
    "NUR QUANT • S&P 500 30-Day Monte Carlo (Spot: " <> ToString[Round[spxLast, 1]] <> ", Vol: " <> ToString[Round[annVol * 100, 0.1]] <> "%)",
    White, Bold, 20, FontFamily -> "Sans"
  ],
  FrameLabel -> {
    Style["Trading Days Forward", GrayLevel[0.8], 15],
    Style["Projected Index Level", GrayLevel[0.8], 15]
  },
  PlotLegends -> Placed[
    LineLegend[
      {amber, emerald, redCol},
      {"95th Percentile", "Median Path", "5th Percentile"},
      LabelStyle -> Directive[White, Bold, 13],
      LegendFunction -> (Framed[#, Background -> panelBg, FrameStyle -> GrayLevel[0.3], FrameMargins -> 8] &)
    ],
    {0.18, 0.20}
  ]
];
Export[outMcPath, mcPlot, "PNG", ImageResolution -> 144];

(* 2. Cross-Asset Correlation MatrixPlot *)
minLen = Min[Map[Length, returnSeries]];
aligned = Transpose[Map[Take[#, -minLen] &, returnSeries]];
corrMat = Round[Correlation[aligned], 0.01];
nAssets = Length[assetLabels];

corrLabels = Flatten[Table[
  Text[Style[NumberForm[corrMat[[i, j]], {3, 2}],
    If[corrMat[[i, j]] > 0.30, Black, White], Bold, 15],
    {j - 0.5, nAssets - i + 0.5}],
  {i, nAssets}, {j, nAssets}
]];

heatPlot = MatrixPlot[
  corrMat,
  ColorFunction -> "TemperatureMap",
  ColorFunctionScaling -> False,
  PlotRange -> {-1, 1},
  Frame -> True,
  FrameTicks -> {
    {Table[{i, Style[assetLabels[[i]], White, Bold, 15]}, {i, nAssets}], None},
    {None, Table[{i, Style[assetLabels[[i]], White, Bold, 15]}, {i, nAssets}]}
  },
  Epilog -> corrLabels,
  Background -> darkBg,
  ImageSize -> {920, 760},
  PlotLabel -> Style["NUR QUANT • 90-Day Cross-Asset Correlation Matrix", White, Bold, 20, FontFamily -> "Sans"]
];
Export[outCorrPath, heatPlot, "PNG", ImageResolution -> 144];

(* 3. Nelson-Siegel US Sovereign Yield Curve Fit *)
nsModel[t_, b0_, b1_, b2_, lam_] := b0 + b1 * ((1 - Exp[-t/lam])/(t/lam)) + b2 * (((1 - Exp[-t/lam])/(t/lam)) - Exp[-t/lam]);
nsFit = Quiet[Check[
  NonlinearModelFit[
    yieldPoints,
    {nsModel[t, b0, b1, b2, lam], lam > 0.2 && lam < 10.0},
    {{b0, 4.4}, {b1, -0.1}, {b2, -0.3}, {lam, 1.8}},
    t
  ],
  $Failed
]];

gridTenors = {0.25, 1.0, 2.0, 5.0, 10.0, 20.0, 30.0};
fittedYields = If[nsFit === $Failed,
  Map[Round[Mean[yieldPoints[[All, 2]]], 0.02] &, gridTenors],
  Map[Round[nsFit[#], 0.02] &, gridTenors]
];

If[StringQ[outYcPath] && outYcPath =!= "",
  ycPlot = Show[
    Plot[If[nsFit === $Failed, Mean[yieldPoints[[All, 2]]], nsFit[t]], {t, 0.25, 30},
      PlotStyle -> Directive[Thickness[0.006], emerald]
    ],
    ListPlot[yieldPoints, PlotStyle -> Directive[PointSize[0.022], amber]],
    Background -> darkBg,
    Frame -> True,
    FrameStyle -> Directive[GrayLevel[0.65], 14],
    GridLines -> Automatic,
    GridLinesStyle -> Directive[GrayLevel[0.2], Dotted],
    PlotRange -> {{0, 31}, {Min[yieldPoints[[All, 2]]] - 0.6, Max[yieldPoints[[All, 2]]] + 0.6}},
    ImageSize -> {1000, 560},
    FrameLabel -> {Style["Maturity (Years)", GrayLevel[0.8], 15], Style["Yield (%)", GrayLevel[0.8], 15]},
    PlotLabel -> Style["NUR QUANT • Nelson-Siegel US Treasury Yield Curve", White, Bold, 20, FontFamily -> "Sans"]
  ];
  Export[outYcPath, ycPlot, "PNG", ImageResolution -> 144];
];

(* 4. Structured Open Quant Signals JSON for <50ms CDN / Web Terminal *)
regime = Which[annVol < 0.15, "LOW_VOL_EXPANSION", annVol <= 0.22, "NEUTRAL_TRANSITION", True, "HIGH_VOL_STRESS"];
spxGoldCorr = If[nAssets >= 4, corrMat[[1, 4]], 0.0];

If[StringQ[outJsonPath] && outJsonPath =!= "",
  Export[outJsonPath, <|
    "updatedAtUtc" -> DateString["ISODateTime", TimeZone -> 0] <> "Z",
    "engine" -> "Wolfram Mathematica " <> ToString[$VersionNumber],
    "spxSpot" -> Round[spxLast, 0.1],
    "spxAnnualizedDriftPct" -> Round[annMu * 100, 0.01],
    "spxAnnualizedVolPct" -> Round[annVol * 100, 0.01],
    "iasamRegime" -> regime,
    "monteCarlo30d" -> <|
      "horizonDays" -> days,
      "paths" -> nPaths,
      "p5" -> Round[Last[q05], 1],
      "p50" -> Round[Last[q50], 1],
      "p95" -> Round[Last[q95], 1]
    |>,
    "correlationMatrix" -> <|
      "labels" -> assetLabels,
      "matrix" -> Map[Round[#, 0.01] &, corrMat, {2}],
      "spxGoldCorr" -> Round[spxGoldCorr, 0.01]
    |>,
    "nelsonSiegel" -> <|
      "tenors" -> gridTenors,
      "fittedYields" -> fittedYields,
      "curveSlope10yMinus3mBps" -> Round[(Last[Select[yieldPoints, #[[1]] == 10.0 &]][[2]] - yieldPoints[[1, 2]]) * 100, 1]
    |>
  |>, "RawJSON"];
];

Print["MATHEMATICA_EXPORTS_OK"];
Exit[0];
