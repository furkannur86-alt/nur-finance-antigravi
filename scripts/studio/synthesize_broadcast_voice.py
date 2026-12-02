#!/usr/bin/env python3
"""
NUR Finance Broadcast Studio — Kokoro-82M Indistinguishable Human Anchor TTS + Audio Mastering
Generates studio-grade English Bloomberg broadcast voiceover using local Kokoro-82M ONNX,
syncs exact sentence-level SRT captions, and masters audio to broadcast -14 LUFS with
subtle newsroom ambient bed.
"""

import json
import os
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

MODEL_DIR = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "nur-tts" / "kokoro"
MODEL_PATH = MODEL_DIR / "kokoro-v1.0.fp16.onnx"
VOICES_PATH = MODEL_DIR / "voices-v1.0.bin"

OUT_DIR = Path(__file__).resolve().parent / "audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Broadcast script carefully timed into 4 visual scenes (~48 seconds total)
SEGMENTS = [
    {
        "scene": "earth_intro",
        "headline": "GLOBAL MACRO PULSE // LIVE ORBITAL & QUANT TERMINAL",
        "subline": "NUR Finance Executive Desk • New York & Frankfurt Live Coverage",
        "text": (
            "Good morning, and welcome to NUR Finance. "
            "I'm Abigail Vance, live from our New York desk, bringing you a real-time look inside "
            "the NUR Sovereign Terminal."
        ),
        "pause_after": 0.42,
    },
    {
        "scene": "earth_3d",
        "headline": "NUR EARTH 3D // MARITIME CHOKEPOINTS & ENERGY TELEMETRY",
        "subline": "Strait of Hormuz & Bab-el-Mendeb Live OSINT Risk Pricing Active",
        "text": (
            "Starting on our three-D orbital NUR Earth globe on the left. "
            "We are actively tracking maritime shipping lanes and war-risk insurance spreads across "
            "the Strait of Hormuz and Bab-el-Mendeb, feeding geopolitical shock telemetry directly "
            "into global energy and equity models."
        ),
        "pause_after": 0.45,
    },
    {
        "scene": "charts_nvda",
        "headline": "LIVE QUANT CHARTS // NVIDIA (NVDA) 60 FPS TECHNICAL MATRIX",
        "subline": "EMA 20/50 Crossover • Bollinger Volatility Bands • Wilder RSI(14) Telemetry",
        "text": (
            "Now shift your eye to our live sixty-frame-per-second candlestick chart on the right. "
            "Inside the NUR Terminal, you can track institutional order flow on NVIDIA in real time, "
            "combining twenty and fifty-period exponential moving averages, Bollinger bands, "
            "and Wilder RSI momentum without leaving a single screen."
        ),
        "pause_after": 0.45,
    },
    {
        "scene": "verticals_outro",
        "headline": "SOVEREIGN VERTICALS // SATELLITE, SUPPLY CHAIN & DORA DEFENSE",
        "subline": "10 Institutional Verticals • C2PA 2.1 Verified • Informational Only (§32 KWG)",
        "text": (
            "And with our new Sovereign Verticals and Cyber Defense suites, analysts pair "
            "Sentinel-Two satellite port activity, supply chain bottlenecks, and parametric risk pricing "
            "in one unified workspace. "
            "Explore the live terminal today at nurfinans dot com. "
            "Informational analytics only, not financial advice."
        ),
        "pause_after": 0.6,
    },
]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def split_caption_chunks(text: str, max_words: int = 8) -> list[str]:
    words = text.split()
    chunks = []
    for i in range(0, len(words), max_words):
        chunks.append(" ".join(words[i : i + max_words]))
    return chunks


def main():
    print(f"Loading Kokoro-82M studio model from {MODEL_PATH}...")
    kokoro = Kokoro(str(MODEL_PATH), str(VOICES_PATH))

    # Blend 65% af_bella (warm, crisp American news anchor) + 35% af_sarah (clear broadcast authority)
    # Fall back cleanly to af_heart if blend not supported
    try:
        v1 = kokoro.get_voice_style("af_bella")
        v2 = kokoro.get_voice_style("af_sarah")
        voice_style = 0.65 * v1 + 0.35 * v2
        voice_label = "blend(af_bella:0.65 + af_sarah:0.35)"
    except Exception:
        voice_style = "af_heart"
        voice_label = "af_heart"
    print(f"Using human studio voice profile: {voice_label}")

    all_audio = []
    timeline = []
    srt_lines = []
    srt_idx = 1
    cursor = 0.25
    sr = 24000

    # Brief 0.25s clean studio lead-in
    all_audio.append(np.zeros(int(sr * cursor), dtype=np.float32))

    for seg in SEGMENTS:
        samples, sample_rate = kokoro.create(
            seg["text"],
            voice=voice_style,
            speed=0.98,
            lang="en-us",
        )
        sr = sample_rate
        dur = len(samples) / sr
        start_t = cursor
        end_t = cursor + dur

        timeline.append(
            {
                "scene": seg["scene"],
                "headline": seg["headline"],
                "subline": seg["subline"],
                "start": round(start_t, 3),
                "end": round(end_t + seg["pause_after"], 3),
            }
        )

        # Build crisp word-weighted subtitles for this segment
        chunks = split_caption_chunks(seg["text"], max_words=7)
        total_chars = max(1, sum(len(c) for c in chunks))
        c_cursor = start_t
        for ch in chunks:
            ch_dur = dur * (len(ch) / total_chars)
            srt_lines.append(
                f"{srt_idx}\n{fmt_srt_time(c_cursor)} --> {fmt_srt_time(c_cursor + ch_dur)}\n{ch}\n"
            )
            srt_idx += 1
            c_cursor += ch_dur

        all_audio.append(samples.astype(np.float32))
        pause_samples = np.zeros(int(sr * seg["pause_after"]), dtype=np.float32)
        all_audio.append(pause_samples)
        cursor = end_t + seg["pause_after"]

    full_audio = np.concatenate(all_audio)
    raw_wav = OUT_DIR / "abigail_broadcast_raw.wav"
    sf.write(str(raw_wav), full_audio, sr)

    # Master audio to Bloomberg TV broadcast standard (-14 LUFS, crisp vocal presence, subtle studio bed)
    master_wav = OUT_DIR / "abigail_broadcast_master.wav"
    total_dur = len(full_audio) / sr

    # Synthesize a subtle, warm institutional newsroom ambient pad (low chord pulse at -29 dB)
    t = np.linspace(0, total_dur, len(full_audio), endpoint=False, dtype=np.float32)
    # Soft D-minor9 broadcast bed (73.42 Hz, 110 Hz, 146.83 Hz, 220 Hz) with gentle 120 BPM pulse
    pulse = 0.75 + 0.25 * np.sin(2 * np.pi * 2.0 * t)
    pad = (
        0.45 * np.sin(2 * np.pi * 73.42 * t)
        + 0.30 * np.sin(2 * np.pi * 110.00 * t)
        + 0.15 * np.sin(2 * np.pi * 146.83 * t)
        + 0.10 * np.sin(2 * np.pi * 220.00 * t)
    ) * pulse
    # Smooth fade in/out on bed
    fade_len = min(int(sr * 1.5), len(pad) // 4)
    pad[:fade_len] *= np.linspace(0, 1, fade_len, dtype=np.float32)
    pad[-fade_len:] *= np.linspace(1, 0, fade_len, dtype=np.float32)
    bed_wav = OUT_DIR / "newsroom_bed.wav"
    sf.write(str(bed_wav), (pad * 0.028).astype(np.float32), sr)

    # Broadcast mastering via FFmpeg: warm vocal EQ + de-mud highpass + compression + mix with ambient bed + loudnorm
    cmd = [
        "ffmpeg", "-y",
        "-i", str(raw_wav),
        "-i", str(bed_wav),
        "-filter_complex",
        "[0:a]aresample=48000,highpass=f=75,equalizer=f=240:t=q:w=1.2:g=1.8,equalizer=f=3200:t=q:w=1.5:g=1.5,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120:makeup=2[vox];"
        "[1:a]aresample=48000,lowpass=f=650,volume=0.85[bed];"
        "[vox][bed]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=9[out]",
        "-map", "[out]",
        "-ar", "48000",
        "-ac", "2",
        str(master_wav),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    srt_path = OUT_DIR / "abigail_broadcast.srt"
    srt_path.write_text("\n".join(srt_lines), encoding="utf-8")

    timeline_path = OUT_DIR / "timeline.json"
    timeline_path.write_text(
        json.dumps({"totalDurationSec": round(total_dur, 3), "voice": voice_label, "segments": timeline}, indent=2),
        encoding="utf-8",
    )

    print(f"SUCCESS: Broadcast master audio ready ({total_dur:.2f}s) -> {master_wav}")
    print(f"Timeline: {json.dumps(timeline, indent=2)}")


if __name__ == "__main__":
    main()

