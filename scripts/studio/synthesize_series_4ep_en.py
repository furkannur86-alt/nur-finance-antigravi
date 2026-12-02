#!/usr/bin/env python3
"""
NUR Finance New York Desk — 4-Episode English Terminal Series Voiceover Producer
Uses local offline Kokoro-82M neural human broadcast voice (am_michael) + FFmpeg
Wall Street studio mastering (EBU R128 -14 LUFS) + exact sentence SRT & timeline.json.
"""

import json
import os
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

STUDIO = Path(__file__).resolve().parent
OUT_ROOT = STUDIO / "audio_series_en"
OUT_ROOT.mkdir(parents=True, exist_ok=True)

KOKORO_DIR = Path(os.environ.get("LOCALAPPDATA", "")) / "Programs" / "nur-tts" / "kokoro"
MODEL_PATH = KOKORO_DIR / "kokoro-v1.0.fp16.onnx"
VOICES_PATH = KOKORO_DIR / "voices-v1.0.bin"
VOICE_ID = "am_michael"  # Crisp, authoritative American Wall Street broadcast anchor

EPISODES = [
    {
        "id": "EP01_Overview_and_3D_Earth",
        "episodeBadge": "EPISODE 1 / 4  •  TERMINAL & 3D EARTH",
        "segments": [
            {
                "scene": "ep1_dashboard",
                "rightLabel": "LIVE WORKSTATION  //  NUR FINANCE DASHBOARD",
                "headline": "EPISODE 1: NUR FINANCE SOVEREIGN TERMINAL OS v8.1",
                "subline": "Real-Time Market Data · Global Indices · Institutional Single-Glass Interface",
                "sentences": [
                    "Welcome to episode one of our NUR Finance Terminal tour, live from our New York desk.",
                    "On the right, you are looking at the live NUR Finance Sovereign Workstation.",
                    "Equities, indices, commodities, and global market telemetry converge on one institutional interface.",
                ],
            },
            {
                "scene": "earth_de",
                "rightLabel": "NUR EARTH 3D  //  SATELLITE & MARITIME RADAR",
                "headline": "NUR EARTH 3D // GEOPOLITICS MEETS CAPITAL MARKETS",
                "subline": "Strait of Hormuz · Bab el-Mandeb · Live OSINT Risk Premium Tracking",
                "sentences": [
                    "And now we switch straight into our three-dimensional NUR Earth satellite globe.",
                    "Critical shipping chokepoints and live geopolitical telemetry link straight to oil, freight, and global markets.",
                    "In episode two, we dive into our sixty-frames-per-second charts and sovereign quant engine.",
                ],
            },
        ],
    },
    {
        "id": "EP02_Charts_and_Quant_Engine",
        "episodeBadge": "EPISODE 2 / 4  •  LIVE CHARTS & QUANT",
        "segments": [
            {
                "scene": "charts_de",
                "rightLabel": "60-FPS CANDLESTICK  //  SAP.DE & GLOBAL EQUITIES",
                "headline": "EPISODE 2: 60-FPS LIVE CHARTS & TECHNICAL MATRIX",
                "subline": "EMA 20/50 · Bollinger Bands · Wilder RSI(14) · Zero-Delay Canvas2D",
                "sentences": [
                    "Welcome back to episode two of our New York terminal walkthrough.",
                    "On the right, our Canvas2D charting engine renders live candlesticks at sixty frames per second.",
                    "Moving averages, Bollinger Bands, and Wilder RSI update continuously without visual lag.",
                ],
            },
            {
                "scene": "ep2_sov6",
                "rightLabel": "SOVEREIGN v6.5  //  IASAM REGIMES & SOBOL CVaR",
                "headline": "QUANT TELEMETRY // BAYESIAN REGIMES & YIELD CURVE",
                "subline": "100,000 Sobol Monte Carlo Paths · Tail-Risk CVaR · Sovereign Yield Curve",
                "sentences": [
                    "Next to the Treasury yield curve, our Sovereign Quant Engine tracks four market regimes in real time.",
                    "Sobol Monte Carlo simulations quantify tail-risk exposure across institutional portfolios.",
                    "In episode three, we explore ten institutional verticals and our corporate cyber defense suite.",
                ],
            },
        ],
    },
    {
        "id": "EP03_Verticals_and_Cyber_Defense",
        "episodeBadge": "EPISODE 3 / 4  •  10 VERTICALS & NUR-FCDS",
        "segments": [
            {
                "scene": "verticals_de",
                "rightLabel": "SOVEREIGN VERTICALS  //  ESG · REAL ESTATE · SAT",
                "headline": "EPISODE 3: TEN INSTITUTIONAL VERTICALS IN ONE PANEL",
                "subline": "EU Taxonomy & CSRD · Global Real Estate · Critical Minerals · Sentinel-2",
                "sentences": [
                    "In episode three, we open our ten institutional verticals inside the terminal.",
                    "From ESG and CSRD compliance to prime real estate, critical minerals, and Sentinel-2 satellite telemetry.",
                    "Every data stream is strictly informational and engineered for institutional risk teams.",
                ],
            },
            {
                "scene": "ep3_fcds",
                "rightLabel": "NUR-FCDS DEFENSE  //  DORA · SWIFT IDS · BGP/RPKI",
                "headline": "NUR-FCDS CYBER DEFENSE // FIVE PROTECTION MODULES",
                "subline": "ISO 20022 & SWIFT IDS · EU DORA Art. 19 · AI Firewall · Exchange BGP/RPKI",
                "sentences": [
                    "Right below that runs NUR-FCDS, our five-module corporate cyber defense command center.",
                    "SWIFT anomaly detection, EU DORA readiness, AI prompt firewall, exchange BGP monitoring, and a read-only wallet shield.",
                    "In our finale, episode four reveals our four-agent AI council and global media hub.",
                ],
            },
        ],
    },
    {
        "id": "EP04_AI_Council_and_Media_Empire",
        "episodeBadge": "EPISODE 4 / 4  •  4-AI COUNCIL & MEDIA HUB",
        "segments": [
            {
                "scene": "ep4_debate",
                "rightLabel": "4-AI DEBATE COUNCIL  //  BULL · BEAR · FORENSIC",
                "headline": "EPISODE 4: FOUR-AGENT AI COUNCIL FOR OBJECTIVE RESEARCH",
                "subline": "Structured Pro & Contra Debate · Financial Forensics · Transparent Scoring",
                "sentences": [
                    "For our series finale, episode four opens our four-agent AI investment research council.",
                    "Bull, Bear, Forensic Accounting, and Chief Risk Judge debate every thesis with full transparency.",
                    "Every argument is backed by quantitative balance-sheet telemetry, never opaque black-box calls.",
                ],
            },
            {
                "scene": "ep4_social",
                "rightLabel": "OMNICHANNEL HUB  //  28 YOUTUBE CHANNELS & TIKTOK",
                "headline": "NUR MEDIA EMPIRE // YOUTUBE, TIKTOK, REELS & TELEGRAM",
                "subline": "8 Languages · 3-Wave Scheduler · C2PA 2.1 · Informational Market Intelligence",
                "sentences": [
                    "And through our Omnichannel Media Hub, we distribute institutional briefings across twenty-eight YouTube channels, TikTok, Reels, and Telegram.",
                    "Always C2PA 2.1 verified and strictly informational market intelligence, never financial advice.",
                    "Explore the live terminal now at nurfinans.com, reporting from New York.",
                ],
            },
        ],
    },
]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{r:03d}"


def build_episode(kokoro: Kokoro, ep: dict):
    ep_dir = OUT_ROOT / ep["id"]
    ep_dir.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="nur-en-") as tmp:
        tmp_dir = Path(tmp)
        all_pcm = []
        sr_out = 24000
        pause_between = np.zeros(int(sr_out * 0.24), dtype=np.float32)
        pause_scene = np.zeros(int(sr_out * 0.42), dtype=np.float32)

        cursor = 0.0
        srt_lines = []
        cue_idx = 1
        seg_meta = []

        for s_idx, seg in enumerate(ep["segments"]):
            seg_start = cursor
            for sent in seg["sentences"]:
                samples, sr = kokoro.create(sent, voice=VOICE_ID, speed=1.03, lang="en-us")
                if sr != sr_out:
                    sr_out = sr
                # Trim leading/trailing near-silence for crisp broadcast pacing
                abs_s = np.abs(samples)
                nz = np.where(abs_s > 0.008)[0]
                if len(nz) > 0:
                    i0 = max(0, int(nz[0]) - int(sr * 0.03))
                    i1 = min(len(samples), int(nz[-1]) + int(sr * 0.05))
                    samples = samples[i0:i1]
                dur = len(samples) / sr
                t0 = cursor
                t1 = cursor + dur
                srt_lines.append(f"{cue_idx}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{sent}\n")
                cue_idx += 1
                all_pcm.append(samples.astype(np.float32))
                all_pcm.append(pause_between)
                cursor = t1 + len(pause_between) / sr_out
            if s_idx == 0:
                all_pcm.append(pause_scene)
                cursor += len(pause_scene) / sr_out
            seg_meta.append({
                "scene": seg["scene"],
                "rightLabel": seg["rightLabel"],
                "headline": seg["headline"],
                "subline": seg["subline"],
                "start": round(seg_start, 3),
                "end": round(cursor, 3),
            })

        # Add clean 0.6s tail for broadcast outro breath
        all_pcm.append(np.zeros(int(sr_out * 0.60), dtype=np.float32))
        cursor += 0.60
        raw_wav = tmp_dir / "voice_raw.wav"
        sf.write(str(raw_wav), np.concatenate(all_pcm), sr_out)

        # Wall Street Broadcast Mastering: warm studio presence EQ + subtle newsroom floor + EBU R128 -14 LUFS
        master_wav = ep_dir / "master.wav"
        cmd = [
            "ffmpeg", "-y", "-nostdin",
            "-i", str(raw_wav),
            "-f", "lavfi", "-i", f"anoisesrc=color=brown:amplitude=0.0022:d={cursor:.2f}:r=48000",
            "-filter_complex",
            (
                "[0:a]aresample=48000,highpass=f=75,equalizer=f=180:width_type=o:width=1.2:g=2.2,"
                "equalizer=f=3200:width_type=o:width=1.4:g=2.0,acompressor=threshold=-18dB:ratio=2.8:attack=8:release=110,"
                "loudnorm=I=-14:TP=-1.5:LRA=7[v];"
                "[1:a]lowpass=f=380,volume=0.55[bed];"
                "[v][bed]amix=inputs=2:duration=first:dropout_transition=0.2,alimiter=limit=-1.0dB[out]"
            ),
            "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
            str(master_wav),
        ]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        (ep_dir / "captions.srt").write_text("\n".join(srt_lines), encoding="utf-8")
        (ep_dir / "timeline.json").write_text(
            json.dumps(
                {
                    "id": ep["id"],
                    "episodeBadge": ep["episodeBadge"],
                    "voice": f"kokoro-82m/{VOICE_ID}",
                    "totalDurationSec": round(cursor, 2),
                    "segments": seg_meta,
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(f"[EN AUDIO OK] {ep['id']} -> {cursor:.2f}s ({master_wav.stat().st_size // 1024} KB)")


def main():
    kokoro = Kokoro(str(MODEL_PATH), str(VOICES_PATH))
    for ep in EPISODES:
        build_episode(kokoro, ep)
    print("ALL 4 NEW YORK ENGLISH VOICEOVERS COMPLETE.")


if __name__ == "__main__":
    main()

