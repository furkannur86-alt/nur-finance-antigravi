(* NUR FINANCE — MATHEMATICA 13.2 INSTITUTIONAL QUANT VISUAL ENGINE
   Reads public market close arrays from JSON and exports two dark-themed charts:
   1. monte_carlo_spx.png   — 30-day Geometric Brownian Motion fan (5th / 50th / 95th)
   2. correlation_heatmap.png — 5x5 multi-asset log-return correlation MatrixPlot
*)

inputPath = Environment["NUR_QUANT_INPUT"];
outMcPath = Environment["NUR_OUT_MC"];
outCorrPath = Environment["NUR_OUT_CORR"];

args = $ScriptCommandLine;
If[(inputPath === $Failed || inputPath === "") && Length[args] >= 4,
  inputPath = args[[2]];
  outMcPath = args[[3]];
  outCorrPath = args[[4]];
];

If[inputPath === $Failed || inputPath === "" || outMcPath === $Failed || outCorrPath === $Failed,
  Print["Usage: set NUR_QUANT_INPUT, NUR_OUT_MC, NUR_OUT_CORR or pass args"];
  Exit[1];
];

raw = Import[inputPath, "RawJSON"];
spxLast = N[raw["spxLast"]];
annMu = N[raw["spxDrift"]];
annVol = N[Max[0.05, raw["spxVol"]]];
assetLabels = raw["labels"];
returnSeries = Map[N, raw["returns"]];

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
darkBg = RGBColor[0.024, 0.035, 0.067];
emerald = RGBColor[0.0, 0.784, 0.588];
cyan = RGBColor[0.22, 0.74, 0.97];
amber = RGBColor[0.96, 0.65, 0.14];

mcPlot = ListLinePlot[
  Join[samplePaths, {q95, q50, q05}],
  PlotStyle -> Join[
    Table[Directive[Opacity[0.16], Thickness[0.002], cyan], {Length[samplePaths]}],
    {
      Directive[Thickness[0.005], Dashed, amber],
      Directive[Thickness[0.007], emerald],
      Directive[Thickness[0.005], Dashed, RGBColor[0.94, 0.27, 0.27]]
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
      {amber, emerald, RGBColor[0.94, 0.27, 0.27]},
      {"95th Percentile", "Median Path", "5th Percentile"},
      LabelStyle -> Directive[White, Bold, 13],
      LegendFunction -> (Framed[#, Background -> RGBColor[0.055, 0.082, 0.149], FrameStyle -> GrayLevel[0.3], FrameMargins -> 8] &)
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
Print["MATHEMATICA_EXPORTS_OK"];
Exit[0];
