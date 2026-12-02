#!/usr/bin/env python3
"""
NUR Finance Deutschland (Frankfurt Desk) — Native German Broadcast Voiceover & Mastering
Uses Microsoft's flagship Multilingual HD native German voice (de-DE-SeraphinaMultilingualNeural),
natural German Hochdeutsch broadcast phrasing, exact sentence-level timing + SRT generation,
warm Frankfurt newsroom studio mastering (-14 LUFS EBU R128 + subtle newsroom ambient pulse).
"""

import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
import numpy as np
import soundfile as sf

OUT_DIR = Path(__file__).resolve().parent / "audio_de"
OUT_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "de-DE-SeraphinaMultilingualNeural"

SEGMENTS = [
    {
        "scene": "intro",
        "headline": "NUR FINANCE DEUTSCHLAND // LIVE AUS FRANKFURT AM MAIN",
        "subline": "Sovereign Terminal OS v8.1  |  DAX 40 · EZB-Liquidität · Globale Makro-Telemetrie",
        "text": (
            "Guten Tag und herzlich willkommen bei NUR Finance aus unserem Studio in Frankfurt. "
            "Ich bin Katharina Vogt und zeige Ihnen heute live, wie unser Sovereign Terminal "
            "Satellitendaten, globale Märkte und institutionelle Chart-Analysen auf einem Bildschirm vereint."
        ),
        "pause_after": 0.45,
    },
    {
        "scene": "earth_3d",
        "headline": "NUR EARTH 3D // MARITIME ENGPAESSE & SATELLITEN-TELEMETRIE",
        "subline": "Straße von Hormus · Bab-el-Mandeb · Echtzeit-Energie- und Frachtrisiko-Radar",
        "text": (
            "Werfen wir zuerst einen Blick links auf unsere dreidimensionale NUR-Earth-Satellitenkugel. "
            "In Echtzeit überwachen wir kritische Seewege wie die Straße von Hormus und den Suezkanal "
            "und verknüpfen geopolitische Risikoprämien direkt mit Rohöl-, Anleihe- und Aktienmärkten."
        ),
        "pause_after": 0.45,
    },
    {
        "scene": "charts_de",
        "headline": "LIVE QUANT-CHARTS // SAP SE (DAX 40) 60-FPS-ANALYSE",
        "subline": "EMA 20/50 · Bollinger-Bänder · Wilder RSI(14) · Institutioneller Orderfluss",
        "text": (
            "Rechts sehen Sie unseren Live-Candlestick-Chart direkt aus dem NUR Terminal — "
            "hier am Beispiel von SAP im DAX. Mit sechzig Bildern pro Sekunde verfolgen Analysten "
            "gleitende Durchschnitte, Bollinger-Bänder und den Wilder-RSI-Indikator ohne Verzögerung."
        ),
        "pause_after": 0.45,
    },
    {
        "scene": "verticals_outro",
        "headline": "SOVEREIGN VERTICALS // ESG, REGTECH, DORA & IMMOBILIEN-RADAR",
        "subline": "EU-Taxonomie · BaFin §32 KWG · Frankfurter Spitzenrenditen · C2PA 2.1 Verifiziert",
        "text": (
            "In unseren neuen Sovereign Verticals verbinden wir EU-Taxonomie, DORA-Konformität, "
            "Frankfurter Immobilien-Spitzenrenditen sowie Sentinel-Zwei-Satellitendaten an einem Ort. "
            "Entdecken Sie das Terminal auf nurfinans Punkt com. "
            "Hinweis: Reine Marktinformation, keine Anlageberatung."
        ),
        "pause_after": 0.65,
    },
]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h = ms // 3_600_000
    m = (ms % 3_600_000) // 60_000
    s = (ms % 60_000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def split_chunks(text: str, max_words: int = 7) -> list[str]:
    words = text.split()
    return [" ".join(words[i : i + max_words]) for i in range(0, len(words), max_words)]


async def synthesize_all():
    all_pcm = []
    timeline = []
    srt_lines = []
    srt_idx = 1
    sr = 48000
    cursor = 0.20

    all_pcm.append(np.zeros(int(sr * cursor), dtype=np.float32))

    for i, seg in enumerate(SEGMENTS):
        seg_mp3 = OUT_DIR / f"seg_{i}.mp3"
        seg_wav = OUT_DIR / f"seg_{i}.wav"
        comm = edge_tts.Communicate(seg["text"], VOICE, rate="+1%", pitch="+0Hz")
        await comm.save(str(seg_mp3))

        # Convert MP3 to crisp 48kHz mono WAV and trim leading/trailing dead silence cleanly
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(seg_mp3),
                "-af", "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.35:stop_threshold=-45dB",
                "-ar", str(sr), "-ac", "1", str(seg_wav),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        samples, _ = sf.read(str(seg_wav), dtype="float32")
        if samples.ndim > 1:
            samples = samples[:, 0]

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

        chunks = split_chunks(seg["text"], max_words=7)
        total_chars = max(1, sum(len(c) for c in chunks))
        c_cur = start_t
        for ch in chunks:
            ch_dur = dur * (len(ch) / total_chars)
            srt_lines.append(
                f"{srt_idx}\n{fmt_srt_time(c_cur)} --> {fmt_srt_time(c_cur + ch_dur)}\n{ch}\n"
            )
            srt_idx += 1
            c_cur += ch_dur

        all_pcm.append(samples)
        all_pcm.append(np.zeros(int(sr * seg["pause_after"]), dtype=np.float32))
        cursor = end_t + seg["pause_after"]

    full_audio = np.concatenate(all_pcm)
    raw_wav = OUT_DIR / "katharina_de_raw.wav"
    sf.write(str(raw_wav), full_audio, sr)

    # Subtle Frankfurt newsroom ambient chord pulse at -29 dB
    total_dur = len(full_audio) / sr
    t = np.linspace(0, total_dur, len(full_audio), endpoint=False, dtype=np.float32)
    pulse = 0.78 + 0.22 * np.sin(2 * np.pi * 1.9 * t)
    pad = (
        0.44 * np.sin(2 * np.pi * 82.41 * t)   # E2 warm root
        + 0.30 * np.sin(2 * np.pi * 123.47 * t) # B2 fifth
        + 0.16 * np.sin(2 * np.pi * 164.81 * t) # E3 octave
        + 0.10 * np.sin(2 * np.pi * 246.94 * t) # B3 sheen
    ) * pulse
    fade = min(int(sr * 1.2), len(pad) // 4)
    pad[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
    pad[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    bed_wav = OUT_DIR / "frankfurt_bed.wav"
    sf.write(str(bed_wav), (pad * 0.025).astype(np.float32), sr)

    master_wav = OUT_DIR / "katharina_de_master.wav"
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(raw_wav),
            "-i", str(bed_wav),
            "-filter_complex",
            "[0:a]highpass=f=75,equalizer=f=220:t=q:w=1.2:g=2.0,equalizer=f=3400:t=q:w=1.4:g=1.4,equalizer=f=7500:t=q:w=1.5:g=-1.2,acompressor=threshold=-18dB:ratio=2.4:attack=10:release=110:makeup=2[vox];"
            "[1:a]lowpass=f=600,volume=0.80[bed];"
            "[vox][bed]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=9[out]",
            "-map", "[out]", "-ar", "48000", "-ac", "2",
            str(master_wav),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    (OUT_DIR / "katharina_de.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    (OUT_DIR / "timeline_de.json").write_text(
        json.dumps({"totalDurationSec": round(total_dur, 3), "voice": VOICE, "segments": timeline}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"SUCCESS: Native German studio audio ready ({total_dur:.2f}s) -> {master_wav}")


if __name__ == "__main__":
    asyncio.run(synthesize_all())

