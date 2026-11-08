/**
 * NUR Finance — Market Recap Video Renderer (1080p60 H.264/AAC MP4)
 *
 * Lib-level helper for building the daily market-recap video that
 * `scripts/generate-and-upload-daily-recap.ts` uploads to YouTube.
 *
 * Pipeline:
 *   Stage 1 — TTS         : msedge-tts synthesises `summary` → MP3 in os.tmpdir()
 *   Stage 2 — Frames      : node-canvas PNGs when available, else SVG scene files
 *   Stage 3 — Encode      : ffmpeg (execFile) → libx264 + aac MP4
 *   Stage 4 — Mux + verify: ffprobe duration & size sanity-check
 *
 * This module is strictly server-side (spawns ffmpeg, writes to tmpdir). A
 * runtime window guard is used instead of the `server-only` package to avoid
 * pulling in a new dependency — behaviour is equivalent for Next.js usage.
 *
 * @see scripts/generate-and-upload-daily-recap.ts for the orchestration script
 * @see scripts/youtube-streamer.ts for the 24/7 RTMP sibling
 */

// Server-only guard (no package dependency required).
if (typeof window !== "undefined") {
  throw new Error("videoRenderer: server-only module loaded in a browser context");
}

import { execFile } from "child_process";
import { mkdir, rm, stat, writeFile } from "fs/promises";
import { existsSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { promisify } from "util";

const execFileP = promisify(execFile);

// ─────────────────────────────────────────────────────────────────────────────
// Public types
// ─────────────────────────────────────────────────────────────────────────────

export interface MarketRecapSymbol {
  ticker: string;
  close: number;
  changePct: number;
  headline?: string;
}

export type MarketRecapStage = "tts" | "frames" | "encode" | "mux";

export interface MarketRecapOptions {
  symbols: Array<MarketRecapSymbol>;
  summary: string; // anchor script (<= 1200 chars)
  anchorVoice?: string; // msedge-tts voice short-name, default "en-US-AriaNeural"
  outputPath: string; // absolute .mp4 path
  logoPath?: string; // optional PNG overlay path
  backgroundMusicPath?: string; // optional ambient MP3 (-18 dBFS mix)
  resolution?: { width: number; height: number; fps: number };
  onProgress?: (p: { stage: MarketRecapStage; pct: number }) => void;
}

export interface WordBoundary {
  offsetMs: number;
  durationMs: number;
  text: string;
}

export interface MarketRecapResult {
  outputPath: string;
  durationSec: number;
  videoCodec: string; // "libx264"
  audioCodec: string; // "aac"
  bitrateKbps: number;
  renderedAt: string; // ISO timestamp
  wordBoundaries: WordBoundary[];
  wordBoundariesPath: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal constants
// ─────────────────────────────────────────────────────────────────────────────

const DEFAULT_VOICE = "en-US-AriaNeural";
const DEFAULT_RES = { width: 1920, height: 1080, fps: 60 } as const;

const COLORS = {
  background: "#07090e",
  gold: "#D4AF37",
  emerald: "#10B981",
  red: "#EF4444",
  text: "#E5E7EB",
  dim: "#6B7280",
} as const;

const SUMMARY_MAX_CHARS = 1200;
const OUTPUT_MIN_BYTES = 100 * 1024;

// ─────────────────────────────────────────────────────────────────────────────
// Guards
// ─────────────────────────────────────────────────────────────────────────────

function validate(opts: MarketRecapOptions): void {
  if (!opts || typeof opts !== "object") {
    throw new Error("invalid-opts: options object is required");
  }
  if (!Array.isArray(opts.symbols) || opts.symbols.length < 1) {
    throw new Error("invalid-opts: at least one symbol is required");
  }
  for (const s of opts.symbols) {
    if (!s || typeof s.ticker !== "string" || s.ticker.length === 0) {
      throw new Error("invalid-opts: each symbol needs a non-empty ticker");
    }
    if (typeof s.close !== "number" || !Number.isFinite(s.close)) {
      throw new Error(`invalid-opts: symbol ${s?.ticker ?? "?"} has non-finite close`);
    }
    if (typeof s.changePct !== "number" || !Number.isFinite(s.changePct)) {
      throw new Error(`invalid-opts: symbol ${s.ticker} has non-finite changePct`);
    }
  }
  if (typeof opts.summary !== "string" || opts.summary.length === 0) {
    throw new Error("invalid-opts: summary must be a non-empty string");
  }
  if (opts.summary.length > SUMMARY_MAX_CHARS) {
    throw new Error(`invalid-opts: summary exceeds ${SUMMARY_MAX_CHARS} chars`);
  }
  if (typeof opts.outputPath !== "string" || !opts.outputPath.endsWith(".mp4")) {
    throw new Error("invalid-opts: outputPath must end in .mp4");
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Renderer entry point
// ─────────────────────────────────────────────────────────────────────────────

export async function renderMarketRecapVideo(
  opts: MarketRecapOptions,
): Promise<MarketRecapResult> {
  validate(opts);

  const voice = opts.anchorVoice ?? DEFAULT_VOICE;
  const res = opts.resolution ?? DEFAULT_RES;
  const emit = (stage: MarketRecapStage, pct: number) => {
    try {
      opts.onProgress?.({ stage, pct });
    } catch {
      /* swallow callback errors */
    }
  };

  const workDir = join(
    tmpdir(),
    `nur-recap-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  );
  await mkdir(workDir, { recursive: true });

  try {
    // ── Stage 1 — TTS ────────────────────────────────────────────────────
    emit("tts", 0);
    const { audioFilePath: ttsPath, wordBoundaries } = await synthesiseVoice(
      opts.summary,
      voice,
      workDir,
    );
    const ttsDurationSec = await probeDurationSec(ttsPath);
    emit("tts", 100);

    // ── Stage 2 — Frames ────────────────────────────────────────────────
    emit("frames", 0);
    const framesDir = join(workDir, "frames");
    await mkdir(framesDir, { recursive: true });
    const { kind: framesKind, count: framesCount } = await buildFrames(
      opts.symbols,
      framesDir,
      ttsDurationSec,
      res,
    );
    emit("frames", 100);

    // ── Stage 3 — Encode ────────────────────────────────────────────────
    emit("encode", 0);
    await encodeMp4({
      framesDir,
      framesKind,
      framesCount,
      ttsPath,
      bgMusicPath: opts.backgroundMusicPath,
      logoPath: opts.logoPath,
      outputPath: opts.outputPath,
      res,
    });
    emit("encode", 100);

    // ── Stage 4 — Mux + verify ──────────────────────────────────────────
    emit("mux", 0);
    const outStat = await stat(opts.outputPath);
    if (outStat.size < OUTPUT_MIN_BYTES) {
      throw new Error(
        `mux-verify: output file ${outStat.size} bytes is below ${OUTPUT_MIN_BYTES}`,
      );
    }
    const finalDuration = await probeDurationSec(opts.outputPath);
    const bitrateKbps = Math.round((outStat.size * 8) / Math.max(finalDuration, 0.1) / 1000);
    const wordBoundariesPath = wordBoundariesSidecarPath(opts.outputPath);
    await writeFile(wordBoundariesPath, JSON.stringify(wordBoundaries, null, 2), "utf8");
    emit("mux", 100);

    return {
      outputPath: opts.outputPath,
      durationSec: finalDuration,
      videoCodec: "libx264",
      audioCodec: "aac",
      bitrateKbps,
      renderedAt: new Date().toISOString(),
      wordBoundaries,
      wordBoundariesPath,
    };
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 1 — TTS
// ─────────────────────────────────────────────────────────────────────────────

async function synthesiseVoice(
  text: string,
  voice: string,
  workDir: string,
): Promise<{ audioFilePath: string; wordBoundaries: WordBoundary[] }> {
  // msedge-tts ships with its own type declarations; dynamic import so that
  // the module loads lazily and any WS init failures surface at call time.
  const mod = await import("msedge-tts");
  const tts = new mod.MsEdgeTTS();
  await tts.setMetadata(
    voice,
    mod.OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
    { wordBoundaryEnabled: true },
  );
  const { audioStream } = tts.toStream(text);
  const chunks: Buffer[] = [];
  const wordBoundaries: WordBoundary[] = [];
  await new Promise<void>((resolve, reject) => {
    audioStream.on("data", (chunk: Buffer) => chunks.push(chunk));
    audioStream.on("WordBoundary", (e: { offset: number; duration: number; text: string }) => {
      wordBoundaries.push({ offsetMs: e.offset, durationMs: e.duration, text: e.text });
    });
    audioStream.on("end", () => resolve());
    audioStream.on("error", (err: Error) => reject(err));
  });
  tts.close();
  const audioFilePath = join(workDir, `voice-${Date.now()}.mp3`);
  await writeFile(audioFilePath, Buffer.concat(chunks));
  if (!existsSync(audioFilePath) || chunks.length === 0) {
    throw new Error(`tts: expected audio file not written at ${audioFilePath}`);
  }
  return { audioFilePath, wordBoundaries };
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 2 — Frames (canvas when available, else SVG)
// ─────────────────────────────────────────────────────────────────────────────

type FramesKind = "png" | "svg";

function canvasAvailable(): boolean {
  try {
    return existsSync(join(process.cwd(), "node_modules", "canvas", "package.json"));
  } catch {
    return false;
  }
}

async function buildFrames(
  symbols: Array<MarketRecapSymbol>,
  framesDir: string,
  durationSec: number,
  res: { width: number; height: number; fps: number },
): Promise<{ kind: FramesKind; count: number }> {
  const sceneCount = Math.max(1, Math.ceil(durationSec));
  if (canvasAvailable()) {
    const count = await renderPngFrames(symbols, framesDir, sceneCount, res);
    return { kind: "png", count };
  }
  const count = await renderSvgFrames(symbols, framesDir, sceneCount, res);
  return { kind: "svg", count };
}

async function renderPngFrames(
  symbols: Array<MarketRecapSymbol>,
  framesDir: string,
  sceneCount: number,
  res: { width: number; height: number; fps: number },
): Promise<number> {
  // Lazy dynamic require to keep `canvas` out of the TS resolution graph when
  // it is not installed. node-canvas is a native addon loaded only here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const require_ = eval("require") as (id: string) => any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { createCanvas }: any = require_("canvas");
  for (let i = 0; i < sceneCount; i++) {
    const canvas = createCanvas(res.width, res.height);
    const ctx = canvas.getContext("2d");
    paintScene(ctx, symbols, i, sceneCount, res);
    const buf = canvas.toBuffer("image/png");
    const name = String(i + 1).padStart(6, "0") + ".png";
    await writeFile(join(framesDir, name), buf);
  }
  return sceneCount;
}

 
function paintScene(
  ctx: any,
  symbols: Array<MarketRecapSymbol>,
  index: number,
  total: number,
  res: { width: number; height: number; fps: number },
): void {
  // Background
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, res.width, res.height);

  // Title
  ctx.fillStyle = COLORS.gold;
  ctx.font = "bold 64px monospace";
  ctx.fillText("NUR FINANCE  ·  MARKET RECAP", 80, 120);

  // Scene index
  ctx.fillStyle = COLORS.dim;
  ctx.font = "28px monospace";
  ctx.fillText(`scene ${index + 1} / ${total}`, 80, 170);

  // Symbol table
  ctx.font = "40px monospace";
  const rowH = 70;
  const topY = 260;
  symbols.slice(0, 10).forEach((s, i) => {
    const y = topY + i * rowH;
    ctx.fillStyle = COLORS.text;
    ctx.fillText(s.ticker.padEnd(10), 80, y);
    ctx.fillText(formatPrice(s.close).padStart(12), 420, y);
    ctx.fillStyle = s.changePct >= 0 ? COLORS.emerald : COLORS.red;
    ctx.fillText(formatPct(s.changePct).padStart(10), 720, y);
    if (s.headline) {
      ctx.fillStyle = COLORS.dim;
      ctx.font = "26px monospace";
      ctx.fillText(s.headline.slice(0, 80), 920, y - 8);
      ctx.font = "40px monospace";
    }
  });
}

async function renderSvgFrames(
  symbols: Array<MarketRecapSymbol>,
  framesDir: string,
  sceneCount: number,
  res: { width: number; height: number; fps: number },
): Promise<number> {
  for (let i = 0; i < sceneCount; i++) {
    const svg = buildSceneSvg(symbols, i, sceneCount, res);
    const name = String(i + 1).padStart(6, "0") + ".svg";
    await writeFile(join(framesDir, name), svg, "utf8");
  }
  return sceneCount;
}

function buildSceneSvg(
  symbols: Array<MarketRecapSymbol>,
  index: number,
  total: number,
  res: { width: number; height: number; fps: number },
): string {
  const rows = symbols
    .slice(0, 10)
    .map((s, i) => {
      const y = 260 + i * 70;
      const colour = s.changePct >= 0 ? COLORS.emerald : COLORS.red;
      const head = s.headline
        ? `<text x="920" y="${y - 8}" fill="${COLORS.dim}" font-family="monospace" font-size="26">${xmlEscape(s.headline.slice(0, 80))}</text>`
        : "";
      return [
        `<text x="80"  y="${y}" fill="${COLORS.text}"   font-family="monospace" font-size="40">${xmlEscape(s.ticker)}</text>`,
        `<text x="420" y="${y}" fill="${COLORS.text}"   font-family="monospace" font-size="40" text-anchor="end">${formatPrice(s.close)}</text>`,
        `<text x="720" y="${y}" fill="${colour}"        font-family="monospace" font-size="40" text-anchor="end">${formatPct(s.changePct)}</text>`,
        head,
      ].join("");
    })
    .join("");

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${res.width}" height="${res.height}" viewBox="0 0 ${res.width} ${res.height}">`,
    `<rect width="100%" height="100%" fill="${COLORS.background}"/>`,
    `<text x="80" y="120" fill="${COLORS.gold}" font-family="monospace" font-size="64" font-weight="bold">NUR FINANCE  ·  MARKET RECAP</text>`,
    `<text x="80" y="170" fill="${COLORS.dim}"  font-family="monospace" font-size="28">scene ${index + 1} / ${total}</text>`,
    rows,
    `</svg>`,
  ].join("\n");
}

function formatPrice(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatPct(n: number): string {
  const sign = n >= 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

function wordBoundariesSidecarPath(outputPath: string): string {
  return outputPath.replace(/\.mp4$/i, ".word-boundaries.json");
}

function xmlEscape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 3 — Encode (ffmpeg via execFile — never exec)
// ─────────────────────────────────────────────────────────────────────────────

interface EncodeArgs {
  framesDir: string;
  framesKind: FramesKind;
  framesCount: number;
  ttsPath: string;
  bgMusicPath?: string;
  logoPath?: string;
  outputPath: string;
  res: { width: number; height: number; fps: number };
}

async function encodeMp4(a: EncodeArgs): Promise<void> {
  // One SVG/PNG scene lasts one second; ffmpeg upsamples to the target fps on
  // output. For canvas PNGs we also feed at 1 fps because `buildFrames` emits
  // one PNG per scene-second — a per-frame renderer would multiply disk usage
  // ~60× at 1080p60. Scaling/pad guarantees the exact output resolution.
  const framesPattern = a.framesKind === "png" ? "%06d.png" : "%06d.svg";
  const args: string[] = [
    "-y",
    "-framerate", "1",
    "-i", join(a.framesDir, framesPattern),
    "-i", a.ttsPath,
  ];

  const filterParts: Array<string> = [];
  const audioInputs: Array<string> = ["[1:a]"];

  if (a.bgMusicPath) {
    args.push("-i", a.bgMusicPath);
    audioInputs.push("[2:a]");
  }

  // Video filter chain: scale to target res, pad, enforce fps.
  const vFilter = `scale=${a.res.width}:${a.res.height}:force_original_aspect_ratio=decrease,pad=${a.res.width}:${a.res.height}:(ow-iw)/2:(oh-ih)/2:color=${COLORS.background.replace("#", "0x")},fps=${a.res.fps},format=yuv420p`;
  filterParts.push(`[0:v]${vFilter}[v]`);

  let audioLabel = "1:a";
  if (a.bgMusicPath) {
    // Music is attenuated to approximately -18 dBFS below voice via weights.
    filterParts.push(
      `[1:a]volume=1.0[va];[2:a]volume=0.126[ma];[va][ma]amix=inputs=2:duration=first:dropout_transition=0[a]`,
    );
    audioLabel = "a";
  }

  args.push("-filter_complex", filterParts.join(";"));
  args.push("-map", "[v]");
  args.push("-map", `[${audioLabel}]`);
  args.push(
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "22",
    "-pix_fmt", "yuv420p",
    "-r", String(a.res.fps),
    "-c:a", "aac",
    "-b:a", "192k",
    "-movflags", "+faststart",
    "-shortest",
    a.outputPath,
  );

  await execFileP("ffmpeg", args, { maxBuffer: 32 * 1024 * 1024 });
}

// ─────────────────────────────────────────────────────────────────────────────
// Stage 4 — Probe duration
// ─────────────────────────────────────────────────────────────────────────────

async function probeDurationSec(filePath: string): Promise<number> {
  const { stdout } = await execFileP(
    "ffprobe",
    [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      filePath,
    ],
    { maxBuffer: 1024 * 1024 },
  );
  const n = Number(stdout.trim());
  if (!Number.isFinite(n) || n <= 0) {
    throw new Error(`probe: unable to parse duration from ${filePath}`);
  }
  return n;
}
