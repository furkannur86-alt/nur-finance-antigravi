//               disabled to keep `tsc --noEmit` green until it is wired up.
//
// Mock-only smoke test for src/lib/media/videoRenderer.ts.
// We stub `child_process.execFile`, `fs/promises`, `fs.existsSync` and the
// dynamic import of `msedge-tts` so no real ffmpeg / network / TTS calls run.
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Module-level mocks ──────────────────────────────────────────────────────
// A fake ffmpeg / ffprobe pair: execFile(cmd, args, opts, cb) must behave like
// Node's real signature so `util.promisify` wraps it correctly.
let lastFfmpegArgs: string[] | null = null;
vi.mock("child_process", () => ({
  execFile: (
    cmd: string,
    args: string[],
    _opts: unknown,
    cb: (err: Error | null, stdout: { stdout: string; stderr: string } | string, stderr?: string) => void,
  ) => {
    if (cmd === "ffmpeg") {
      lastFfmpegArgs = args;
      // Resolve with the shape promisify expects: { stdout, stderr }.
      cb(null, { stdout: "", stderr: "" } as never);
    } else if (cmd === "ffprobe") {
      cb(null, { stdout: "12.5\n", stderr: "" } as never);
    } else {
      cb(new Error(`unexpected exec ${cmd}`), "" as never);
    }
  },
}));

// Virtual msedge-tts: writes a tiny fake MP3 to the work dir and returns its
// path. Avoids opening a WebSocket to Microsoft.
vi.mock("msedge-tts", () => ({
  MsEdgeTTS: class {
    async setMetadata(): Promise<void> {}
    toStream(): {
      audioStream: {
        on: (event: string, cb: (...args: unknown[]) => void) => void;
      };
      metadataStream: null;
    } {
      const handlers: Record<string, Array<(...args: unknown[]) => void>> = {};
      const on = (event: string, cb: (...args: unknown[]) => void) => {
        (handlers[event] ??= []).push(cb);
      };
      queueMicrotask(() => {
        (handlers["WordBoundary"] ?? []).forEach((cb) =>
          cb({ offset: 0, duration: 5000000, text: "Markets" }),
        );
        (handlers["WordBoundary"] ?? []).forEach((cb) =>
          cb({ offset: 5000000, duration: 4000000, text: "closed" }),
        );
        (handlers["data"] ?? []).forEach((cb) => cb(Buffer.alloc(1024, 0)));
        (handlers["end"] ?? []).forEach((cb) => cb());
      });
      return { audioStream: { on }, metadataStream: null };
    }
    async toFile(dir: string): Promise<{ audioFilePath: string; metadataFilePath: null }> {
      const { writeFile } = await import("fs/promises");
      const { join } = await import("path");
      const p = join(dir, "voice.mp3");
      await writeFile(p, Buffer.alloc(1024, 0));
      return { audioFilePath: p, metadataFilePath: null };
    }
    close(): void {}
  },
  OUTPUT_FORMAT: {
    AUDIO_24KHZ_48KBITRATE_MONO_MP3: "audio-24khz-48kbitrate-mono-mp3",
  },
}));

// Stat/existsSync shim so the mux-verify stage sees a "large enough" file
// without any real ffmpeg output on disk.
vi.mock("fs", async (orig) => {
  const actual: any = await (orig as () => Promise<unknown>)();
  return {
    ...actual,
    existsSync: (target: string) => !String(target).includes("canvas"),
  };
});

vi.mock("fs/promises", async (orig) => {
  const actual: any = await (orig as () => Promise<unknown>)();
  return {
    ...actual,
    stat: async () => ({ size: 5 * 1024 * 1024 }),
    writeFile: async () => {},
  };
});

// ── Subject under test ──────────────────────────────────────────────────────
import { renderMarketRecapVideo } from "./marketRecapRenderer";

const baseOpts = () => ({
  symbols: [
    { ticker: "SPY", close: 572.34, changePct: 0.42, headline: "fresh ATH" },
    { ticker: "QQQ", close: 498.11, changePct: -0.61 },
  ],
  summary: "Markets closed mixed as tech weighed on the Nasdaq while value names led the S&P.",
  outputPath: "C:/tmp/out.mp4",
});

describe("videoRenderer / input validation", () => {
  beforeEach(() => {
    lastFfmpegArgs = null;
  });

  it("rejects an empty symbols array", async () => {
    await expect(
      renderMarketRecapVideo({ ...baseOpts(), symbols: [] } as never),
    ).rejects.toThrow(/invalid-opts/);
  });

  it("rejects a non-.mp4 outputPath", async () => {
    await expect(
      renderMarketRecapVideo({ ...baseOpts(), outputPath: "C:/tmp/out.mov" } as never),
    ).rejects.toThrow(/invalid-opts: outputPath/);
  });

  it("rejects an empty summary", async () => {
    await expect(
      renderMarketRecapVideo({ ...baseOpts(), summary: "" } as never),
    ).rejects.toThrow(/invalid-opts: summary/);
  });

  it("rejects an oversized summary (>1200 chars)", async () => {
    await expect(
      renderMarketRecapVideo({ ...baseOpts(), summary: "x".repeat(1500) } as never),
    ).rejects.toThrow(/invalid-opts: summary exceeds/);
  });

  it("rejects a symbol with non-finite changePct", async () => {
    await expect(
      renderMarketRecapVideo({
        ...baseOpts(),
        symbols: [{ ticker: "SPY", close: 1, changePct: Number.NaN }],
      } as never),
    ).rejects.toThrow(/invalid-opts/);
  });
});

describe("videoRenderer / happy path (fully mocked)", () => {
  beforeEach(() => {
    lastFfmpegArgs = null;
  });

  it("emits onProgress for all four stages and returns a sane result", async () => {
    const stages: string[] = [];
    const result = await renderMarketRecapVideo({
      ...baseOpts(),
      onProgress: (p) => stages.push(p.stage),
    });

    // Every stage fired at least once.
    for (const expected of ["tts", "frames", "encode", "mux"]) {
      expect(stages).toContain(expected);
    }

    // Shape + value sanity.
    expect(result.outputPath).toBe(baseOpts().outputPath);
    expect(result.videoCodec).toBe("libx264");
    expect(result.audioCodec).toBe("aac");
    expect(typeof result.durationSec).toBe("number");
    expect(result.durationSec).toBeGreaterThan(0);
    expect(typeof result.bitrateKbps).toBe("number");
    expect(result.bitrateKbps).toBeGreaterThan(0);
    expect(typeof result.renderedAt).toBe("string");
    expect(new Date(result.renderedAt).toString()).not.toBe("Invalid Date");

    // Word boundaries captured and sidecar path derived from outputPath.
    expect(result.wordBoundaries).toEqual([
      { offsetMs: 0, durationMs: 5000000, text: "Markets" },
      { offsetMs: 5000000, durationMs: 4000000, text: "closed" },
    ]);
    expect(result.wordBoundariesPath).toBe("C:/tmp/out.word-boundaries.json");

    // ffmpeg actually ran with the expected codec flags.
    expect(lastFfmpegArgs).not.toBeNull();
    expect(lastFfmpegArgs).toEqual(expect.arrayContaining(["-c:v", "libx264", "-c:a", "aac"]));
    expect(lastFfmpegArgs).toEqual(expect.arrayContaining(["-movflags", "+faststart"]));
  });

  it("includes the background-music input when backgroundMusicPath is set", async () => {
    await renderMarketRecapVideo({
      ...baseOpts(),
      backgroundMusicPath: "C:/tmp/ambient.mp3",
    });
    expect(lastFfmpegArgs).not.toBeNull();
    // Three -i inputs: frames, voice, music.
    const iCount = (lastFfmpegArgs ?? []).filter((a) => a === "-i").length;
    expect(iCount).toBe(3);
  });
});
