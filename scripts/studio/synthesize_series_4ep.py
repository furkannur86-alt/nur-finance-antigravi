#!/usr/bin/env python3
"""
NUR Finance Terminal 4-Episode Broadcast Series — Native German Studio Voiceover Synthesizer
Produces 4 cohesive, broadcast-mastered (-14 LUFS) German episodes with exact sentence timelines & SRTs:
  EP01: Sovereign Terminal Überblick & 3D NUR Earth Satelliten-Globus
  EP02: 60-FPS Live-Charts, Sovereign v6.5 CVaR & Zinsstrukturkurve
  EP03: Sovereign Verticals (10 Branchen) & NUR-FCDS Cyber-Abwehr (5 Module)
  EP04: 4-KI-Debattenrat & Omnichannel Media-Imperium (28 YouTube-Kanäle + TikTok)
"""

import asyncio
import json
import subprocess
from pathlib import Path
import edge_tts
import numpy as np
import soundfile as sf

OUT_DIR = Path(__file__).resolve().parent / "audio_series"
OUT_DIR.mkdir(parents=True, exist_ok=True)
VOICE = "de-DE-SeraphinaMultilingualNeural"

EPISODES = [
    {
        "id": "EP01_Ueberblick_und_3D_Earth",
        "episodeBadge": "FOLGE 1 / 4  •  TERMINAL & 3D EARTH",
        "segments": [
            {
                "scene": "ep1_dashboard",
                "rightLabel": "LIVE WORKSTATION  //  NUR FINANCE DASHBOARD",
                "headline": "FOLGE 1: NUR FINANCE SOVEREIGN TERMINAL OS v8.1",
                "subline": "Echtzeit-Marktdaten · Globale Indizes · Alles auf einer institutionellen Oberfläche",
                "text": (
                    "Willkommen zur ersten Folge unserer NUR Finance Terminal-Serie aus Frankfurt. "
                    "Ich bin Katharina Vogt. Rechts sehen Sie unser Live-Dashboard — "
                    "mit Echtzeit-Indizes, Makro-Kennzahlen und direkter Omni-Befehlszeile für blitzschnelle Analysen."
                ),
                "pause_after": 0.40,
            },
            {
                "scene": "earth_de",
                "rightLabel": "NUR EARTH 3D  //  SATELLITEN- & SEEWEG-RADAR",
                "headline": "NUR EARTH 3D // GEOPOLITIK TRIFFT KAPITALMAERKTE",
                "subline": "Straße von Hormus · Bab-el-Mandeb · Live-OSINT-Risikoprämienerfassung",
                "text": (
                    "Und links läuft unsere dreidimensionale NUR-Earth-Satellitenkugel. "
                    "Kritische Seewege wie Hormus und Suez sowie globale Energie- und Lieferkettenrisiken "
                    "werden direkt mit Rohöl-, Anleihe- und Aktienmärkten verknüpft. "
                    "In Folge zwei zeigen wir unsere Live-Charts und Quant-Modelle."
                ),
                "pause_after": 0.55,
            },
        ],
    },
    {
        "id": "EP02_Charts_und_Quant_Engine",
        "episodeBadge": "FOLGE 2 / 4  •  LIVE-CHARTS & QUANT",
        "segments": [
            {
                "scene": "charts_de",
                "rightLabel": "60-FPS CANDLESTICK  //  SAP.DE (DAX 40)",
                "headline": "FOLGE 2: 60-FPS LIVE-CHARTS & TECHNISCHE MATRIX",
                "subline": "EMA 20/50 · Bollinger-Bänder · Wilder RSI(14) · Zero-Delay Canvas2D",
                "text": (
                    "Willkommen zurück zu Folge zwei unserer Terminal-Tour. "
                    "Rechts sehen Sie unsere sechzig-FPS-Candlestick-Engine am Beispiel von SAP im DAX. "
                    "Exponentielle Durchschnitte, Bollinger-Bänder und Wilder-RSI reagieren flüssig in Echtzeit."
                ),
                "pause_after": 0.40,
            },
            {
                "scene": "ep2_sov6",
                "rightLabel": "SOVEREIGN v6.5  //  IASAM REGIME & SOBOL CVaR",
                "headline": "QUANT-TELEMETRIE // BAYESIANISCHE REGIME & ZINSKURVE",
                "subline": "100.000 Sobol-Monte-Carlo-Pfade · Tail-Risk CVaR · Staatsanleihen-Zinskurve",
                "text": (
                    "Direkt daneben berechnet unsere Sovereign-Quant-Engine vier Marktregime, "
                    "Monte-Carlo-Tail-Risiken und internationale Zinsstrukturkurven. "
                    "Institutionelle Risikoanalytik — jederzeit abrufbar auf nurfinans Punkt com."
                ),
                "pause_after": 0.55,
            },
        ],
    },
    {
        "id": "EP03_Verticals_und_Cyber_Abwehr",
        "episodeBadge": "FOLGE 3 / 4  •  10 VERTICALS & NUR-FCDS",
        "segments": [
            {
                "scene": "verticals_de",
                "rightLabel": "SOVEREIGN VERTICALS  //  ESG · RE · SATELLITEN",
                "headline": "FOLGE 3: ZEHN INSTITUTIONELLE VERTICALS IN EINEM PANEL",
                "subline": "EU-Taxonomie & CSRD · Frankfurter Immobilien · Rohstoffe · Sentinel-2 Satelliten",
                "text": (
                    "In Folge drei öffnen wir unsere neuen Sovereign Verticals. "
                    "Von EU-Taxonomie und CSRD-Scores über Frankfurter Immobilien-Spitzenrenditen "
                    "bis zu sechs strategischen Rohstoffzonen und Sentinel-Zwei-Satellitenaktivität."
                ),
                "pause_after": 0.40,
            },
            {
                "scene": "ep3_fcds",
                "rightLabel": "NUR-FCDS DEFENSE  //  DORA · SWIFT IDS · BGP/RPKI",
                "headline": "NUR-FCDS CYBER-ABWEHR // FUENF SICHERHEITSMODULE",
                "subline": "ISO 20022 & SWIFT IDS · EU DORA Art. 19 · AI-Firewall · Börsen-BGP/RPKI",
                "text": (
                    "Für Banken und Fonds integriert NUR-FCDS fünf Schutzmodule: "
                    "SWIFT-Anomalieerkennung, EU-DORA-Konformität, KI-Prompt-Firewall, "
                    "Börsen-BGP-RPKI-Überwachung und einen rein lesenden Wallet-Schutzschild."
                ),
                "pause_after": 0.55,
            },
        ],
    },
    {
        "id": "EP04_KI_Rat_und_Medien_Imperium",
        "episodeBadge": "FOLGE 4 / 4  •  4-KI-RAT & MEDIEN-HUB",
        "segments": [
            {
                "scene": "ep4_debate",
                "rightLabel": "4-KI-DEBATTENRAT  //  BULL · BEAR · FORENSIK · JUDGE",
                "headline": "FOLGE 4: VIER-AGENTEN-KI-RAT FUER OBJEKTIVE ANALYSE",
                "subline": "Strukturierte Pro- und Kontra-Debatte · Bilanzforensik · Transparente Gewichtung",
                "text": (
                    "Zum Finale unserer Serie zeigt Folge vier unsere künstliche Intelligenz. "
                    "Im Vier-Agenten-Debattenrat prüfen Bulle, Bär, Bilanzforensiker und Richter "
                    "jeden Wertpapier-Case aus vier unabhängigen Perspektiven — statt nur einer Meinung."
                ),
                "pause_after": 0.40,
            },
            {
                "scene": "ep4_social",
                "rightLabel": "OMNICHANNEL HUB  //  28 YOUTUBE-KANAELE & TIKTOK",
                "headline": "NUR MEDIA EMPIRE // YOUTUBE, TIKTOK, REELS & TELEGRAM",
                "subline": "8 Sprachen · 3-Wellen-Scheduler · C2PA 2.1 · Reine Marktinformation (§32 KWG)",
                "text": (
                    "Und über unser Omnichannel-Medienzentrum distribuieren wir Markt-Briefings "
                    "in acht Sprachen über achtundzwanzig YouTube-Kanäle, TikTok, Reels und Telegram. "
                    "Testen Sie das Terminal auf nurfinans Punkt com. Keine Anlageberatung."
                ),
                "pause_after": 0.60,
            },
        ],
    },
]


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    return f"{ms//3600000:02d}:{(ms%3600000)//60000:02d}:{(ms%60000)//1000:02d},{ms%1000:03d}"


def chunks(text: str, n: int = 7) -> list[str]:
    w = text.split()
    return [" ".join(w[i : i + n]) for i in range(0, len(w), n)]


async def build_episode_audio(ep: dict):
    ep_id = ep["id"]
    ep_dir = OUT_DIR / ep_id
    ep_dir.mkdir(parents=True, exist_ok=True)
    sr = 48000
    all_pcm = [np.zeros(int(sr * 0.20), dtype=np.float32)]
    cursor = 0.20
    timeline = []
    srt_lines = []
    srt_idx = 1

    for i, seg in enumerate(ep["segments"]):
        mp3 = ep_dir / f"s{i}.mp3"
        wav = ep_dir / f"s{i}.wav"
        await edge_tts.Communicate(seg["text"], VOICE, rate="+2%", pitch="+0Hz").save(str(mp3))
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(mp3),
                "-af", "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.35:stop_threshold=-45dB",
                "-ar", str(sr), "-ac", "1", str(wav),
            ],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        pcm, _ = sf.read(str(wav), dtype="float32")
        if pcm.ndim > 1:
            pcm = pcm[:, 0]
        dur = len(pcm) / sr
        st = cursor
        en = cursor + dur

        timeline.append(
            {
                "scene": seg["scene"],
                "rightLabel": seg["rightLabel"],
                "headline": seg["headline"],
                "subline": seg["subline"],
                "start": round(st, 3),
                "end": round(en + seg["pause_after"], 3),
            }
        )

        ch_list = chunks(seg["text"], 7)
        tot_ch = max(1, sum(len(c) for c in ch_list))
        cc = st
        for c in ch_list:
            cd = dur * (len(c) / tot_ch)
            srt_lines.append(f"{srt_idx}\n{fmt_srt(cc)} --> {fmt_srt(cc + cd)}\n{c}\n")
            srt_idx += 1
            cc += cd

        all_pcm.append(pcm)
        all_pcm.append(np.zeros(int(sr * seg["pause_after"]), dtype=np.float32))
        cursor = en + seg["pause_after"]

    full = np.concatenate(all_pcm)
    raw_wav = ep_dir / "raw.wav"
    sf.write(str(raw_wav), full, sr)

    total_dur = len(full) / sr
    t = np.linspace(0, total_dur, len(full), endpoint=False, dtype=np.float32)
    pulse = 0.78 + 0.22 * np.sin(2 * np.pi * 1.9 * t)
    pad = (
        0.44 * np.sin(2 * np.pi * 82.41 * t)
        + 0.30 * np.sin(2 * np.pi * 123.47 * t)
        + 0.16 * np.sin(2 * np.pi * 164.81 * t)
        + 0.10 * np.sin(2 * np.pi * 246.94 * t)
    ) * pulse
    fade = min(int(sr * 1.0), len(pad) // 4)
    pad[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
    pad[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    bed_wav = ep_dir / "bed.wav"
    sf.write(str(bed_wav), (pad * 0.024).astype(np.float32), sr)

    master_wav = ep_dir / "master.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_wav), "-i", str(bed_wav),
            "-filter_complex",
            "[0:a]highpass=f=75,equalizer=f=220:t=q:w=1.2:g=2.0,equalizer=f=3400:t=q:w=1.4:g=1.4,equalizer=f=7500:t=q:w=1.5:g=-1.2,acompressor=threshold=-18dB:ratio=2.4:attack=10:release=110:makeup=2[vox];"
            "[1:a]lowpass=f=600,volume=0.80[bed];"
            "[vox][bed]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-14:TP=-1.5:LRA=9[out]",
            "-map", "[out]", "-ar", "48000", "-ac", "2", str(master_wav),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    (ep_dir / "captions.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    (ep_dir / "timeline.json").write_text(
        json.dumps(
            {
                "id": ep_id,
                "episodeBadge": ep["episodeBadge"],
                "totalDurationSec": round(total_dur, 3),
                "voice": VOICE,
                "segments": timeline,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"[AUDIO READY] {ep_id}: {total_dur:.2f}s -> {master_wav}")


async def main():
    for ep in EPISODES:
        await build_episode_audio(ep)
    print("ALL 4 EPISODE AUDIO MASTERS READY!")


if __name__ == "__main__":
    asyncio.run(main())

