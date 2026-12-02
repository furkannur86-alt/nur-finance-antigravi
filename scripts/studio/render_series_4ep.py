#!/usr/bin/env python3
"""
NUR Finance Terminal — 4-Episode GPU Lip-Synced Bloomberg Video Series Producer
For each episode (EP01..EP04):
  1. Runs RTX 2050 CUDA Wav2Lip-GAN syllable-accurate lip-sync on public/katharina_office.mp4
     matched to that episode's exact native German master audio.
  2. Composites BOTH:
     - 16:9 YouTube / LinkedIn Master (1920x1080 25fps) — 3-panel executive suite
       (Left: Live 3D NUR Earth / Secondary Live Panel | Center: Real Lip-Synced Katharina Vogt | Right: Live Primary Terminal Panel)
     - 9:16 TikTok / Instagram Reels / YouTube Shorts (1080x1920 25fps) — split-screen
       (Top: Live Terminal Panels switching in sync | Center: Crisp German Captions | Bottom: Real Lip-Synced Katharina Vogt)
  3. Outputs cleanly into Desktop/NUR_TERMINAL_VIDEO_SERISI/ + extracts t=0.5s & mid-episode QA frames.
"""

import json
import os
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

from wav2lip_gpu_sync import sync_video_with_audio

ROOT = Path(__file__).resolve().parents[2]
STUDIO = Path(__file__).resolve().parent
CAP_DE = STUDIO / "captures_de"
CAP_SER = STUDIO / "captures_series"
AUDIO_SER = STUDIO / "audio_series"
WORK = STUDIO / "work_series"
WORK.mkdir(parents=True, exist_ok=True)
OUT_SERIES = Path.home() / "Desktop" / "NUR_TERMINAL_VIDEO_SERISI"
OUT_SERIES.mkdir(parents=True, exist_ok=True)


SCENE_VIDEO_MAP = {
    "earth_de": (CAP_DE / "earth_de_clean.mp4", "crop=750:395:35:452", "increase"),
    "charts_de": (CAP_DE / "charts_de_clean.mp4", "crop=1145:610:270:96", "decrease"),
    "verticals_de": (CAP_DE / "verticals_de_clean.mp4", "crop=1400:750:20:85", "decrease"),
    "ep1_dashboard": (CAP_SER / "ep1_dashboard_clean.mp4", "crop=1400:760:20:85", "decrease"),
    "ep2_sov6": (CAP_SER / "ep2_sov6_clean.mp4", "crop=1400:760:20:85", "decrease"),
    "ep2_yield": (CAP_SER / "ep2_yield_clean.mp4", "crop=1400:760:20:85", "decrease"),
    "ep3_fcds": (CAP_SER / "ep3_fcds_clean.mp4", "crop=1400:760:20:85", "decrease"),
    "ep4_debate": (CAP_SER / "ep4_debate_clean.mp4", "crop=1400:760:20:85", "decrease"),
    "ep4_social": (CAP_SER / "ep4_social_clean.mp4", "crop=1400:760:20:85", "decrease"),
}

# Left screen companion for each episode in 16:9 (always distinct from both Right scenes)
EPISODE_LEFT_MAP = {
    "EP01_Ueberblick_und_3D_Earth": ("charts_de", "LIVE-CHARTS  //  SAP.DE 60-FPS CANDLESTICK"),
    "EP02_Charts_und_Quant_Engine": ("ep2_yield", "ZINSKURVE  //  SOVEREIGN YIELD CURVE"),
    "EP03_Verticals_und_Cyber_Abwehr": ("earth_de", "NUR EARTH 3D  //  MARITIME RISIKO-KORRIDORE"),
    "EP04_KI_Rat_und_Medien_Imperium": ("ep1_dashboard", "LIVE WORKSTATION  //  NUR FINANCE OS v8.1"),
}


def load_font(name: str, size: int):
    for p in [f"C:/Windows/Fonts/{name}", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def escape_ff(p: Path) -> str:
    return str(p).replace("\\", "/").replace(":", "\\:")


def srt_to_ass(srt_path: Path, ass_path: Path, play_w: int, play_h: int, font_size: int, margin_v: int, max_chars: int = 68):
    import textwrap
    raw = srt_path.read_text(encoding="utf-8").strip()
    blocks = [b.strip() for b in raw.split("\n\n") if b.strip()]
    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        f"PlayResX: {play_w}\n"
        f"PlayResY: {play_h}\n"
        "WrapStyle: 0\n"
        "ScaledBorderAndShadow: yes\n\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Broadcast,Arial,{font_size},&H00FFFFFF,&H0000D4AA,&H0008101E,&HB0040814,-1,0,0,0,100,100,0,0,3,8,0,2,64,64,{margin_v},1\n\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )

    def to_ass_time(ts: str) -> str:
        ts = ts.strip().replace(",", ".")
        p = ts.split(":")
        sp = p[2].split(".")
        return f"{int(p[0])}:{p[1]}:{sp[0]}.{(sp[1]+'00')[:2]}"

    events = []
    for blk in blocks:
        lines = blk.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        t0, t1 = lines[1].split("-->")
        txt = " ".join(lines[2:]).replace("{", "(").replace("}", ")")
        wrapped = "\\N".join(textwrap.wrap(txt, width=max_chars, break_long_words=False))
        events.append(f"Dialogue: 0,{to_ass_time(t0)},{to_ass_time(t1)},Broadcast,,0,0,0,,{wrapped}")

    ass_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")


def make_ticker(height: int = 58, font_size: int = 21) -> tuple[Path, int]:
    items = [
        ("DAX 40", "25.777,5", "+1,59%", (16, 220, 130)),
        ("SAP.DE", "189,02 EUR", "+0,85%", (16, 220, 130)),
        ("EUR/USD", "1,0842", "+0,22%", (16, 220, 130)),
        ("BUND 10Y", "2,38%", "-2 bps", (56, 189, 248)),
        ("S&P 500", "7.397,7", "+0,72%", (16, 220, 130)),
        ("NVDA", "$151,50", "+2,45%", (16, 220, 130)),
        ("GOLD", "$2.685", "+0,94%", (16, 220, 130)),
        ("BRENT", "$78,40", "+1,12%", (16, 220, 130)),
        ("BTC/USD", "$59.566", "+1,84%", (16, 220, 130)),
        ("NURFINANS.COM", "TERMINAL SERIE", "C2PA 2.1", (0, 212, 170)),
    ]
    f_sym = load_font("arialbd.ttf", font_size)
    f_val = load_font("arial.ttf", font_size)
    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    cw = sum(
        int(tmp.textlength(s, font=f_sym)) + int(tmp.textlength(v, font=f_val)) + int(tmp.textlength(c, font=f_sym)) + 72
        for s, v, c, _ in items
    )
    img = Image.new("RGBA", (cw * 3, height), (4, 8, 18, 0))
    d = ImageDraw.Draw(img)
    yt = (height - font_size) // 2 - 2
    for rep in range(3):
        x = rep * cw + 10
        for s, v, c, col in items:
            d.text((x, yt), s, fill=(240, 246, 255, 255), font=f_sym); x += int(d.textlength(s, font=f_sym)) + 12
            d.text((x, yt), v, fill=(200, 215, 235, 255), font=f_val); x += int(d.textlength(v, font=f_val)) + 12
            d.text((x, yt), c, fill=(*col, 255), font=f_sym); x += int(d.textlength(c, font=f_sym)) + 20
            d.ellipse([x, height // 2 - 3, x + 6, height // 2 + 3], fill=(0, 212, 170, 180)); x += 28
    out = WORK / f"ticker_{height}.png"
    img.save(str(out), "PNG")
    return out, cw


def make_16x9_hud(ep_badge: str, left_label: str, right_label: str, headline: str, subline: str, out_png: Path):
    W, H = 1920, 1080
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f_brand = load_font("arialbd.ttf", 26)
    f_hdr = load_font("arialbd.ttf", 19)
    f_badge = load_font("arialbd.ttf", 15)
    f_panel = load_font("arialbd.ttf", 14)
    f_name = load_font("arialbd.ttf", 19)
    f_role = load_font("arial.ttf", 14)
    f_hl = load_font("arialbd.ttf", 30)
    f_sub = load_font("arial.ttf", 19)

    d.rectangle([0, 0, W, 62], fill=(5, 10, 20, 245))
    d.rectangle([0, 60, W, 63], fill=(0, 212, 170, 255))
    d.rectangle([0, 0, 212, 60], fill=(0, 212, 170, 255))
    d.text((18, 15), "NUR FINANCE", fill=(4, 10, 18, 255), font=f_brand)
    d.rounded_rectangle([228, 15, 308, 46], radius=4, fill=(220, 38, 38, 255))
    d.ellipse([238, 25, 248, 35], fill=(255, 255, 255, 255))
    d.text((255, 21), "LIVE", fill=(255, 255, 255, 255), font=f_badge)
    d.text((326, 20), f"TERMINAL-SERIE DEUTSCHLAND  |  {ep_badge}", fill=(235, 244, 255, 255), font=f_hdr)
    d.text((1445, 22), "C2PA 2.1 VERIFIZIERT  |  EU AI ACT ART. 50", fill=(130, 165, 200, 255), font=f_badge)

    d.rounded_rectangle([28, 74, 648, 104], radius=4, fill=(8, 18, 36, 240), outline=(0, 212, 255, 220), width=1)
    d.ellipse([40, 84, 50, 94], fill=(0, 212, 255, 255))
    d.text((58, 81), left_label, fill=(0, 220, 255, 255), font=f_panel)
    d.rounded_rectangle([28, 108, 648, 728], radius=6, outline=(0, 212, 255, 190), width=2)

    d.rounded_rectangle([670, 74, 1250, 728], radius=8, outline=(0, 212, 170, 220), width=2)
    d.rounded_rectangle([684, 658, 1236, 718], radius=6, fill=(5, 11, 22, 232), outline=(0, 212, 170, 200), width=1)
    d.rectangle([684, 658, 692, 718], fill=(0, 212, 170, 255))
    d.text((706, 665), "KATHARINA VOGT  //  CHEFMODERATORIN", fill=(255, 255, 255, 255), font=f_name)
    d.text((706, 691), "NUR Finance Frankfurt Desk  |  Sovereign Terminal Tour", fill=(0, 225, 185, 255), font=f_role)

    d.rounded_rectangle([1272, 74, 1892, 104], radius=4, fill=(8, 18, 36, 240), outline=(16, 220, 130, 220), width=1)
    d.ellipse([1284, 84, 1294, 94], fill=(16, 220, 130, 255))
    d.text((1302, 81), right_label, fill=(40, 245, 155, 255), font=f_panel)
    d.rounded_rectangle([1272, 108, 1892, 728], radius=6, outline=(16, 220, 130, 190), width=2)

    d.rectangle([28, 835, 360, 865], fill=(220, 38, 38, 255))
    d.text((44, 842), ep_badge, fill=(255, 255, 255, 255), font=f_badge)
    d.rectangle([28, 865, 1892, 990], fill=(6, 12, 24, 242), outline=(28, 56, 94, 255), width=2)
    d.rectangle([28, 865, 40, 990], fill=(0, 212, 170, 255))
    d.text((60, 880), headline, fill=(255, 255, 255, 255), font=f_hl)
    d.text((60, 932), subline, fill=(165, 200, 235, 255), font=f_sub)

    d.rectangle([0, 1016, W, 1080], fill=(4, 8, 16, 252))
    d.rectangle([0, 1016, W, 1019], fill=(0, 212, 170, 255))
    d.rectangle([0, 1019, 178, 1080], fill=(0, 212, 170, 255))
    d.text((18, 1038), "LIVE MAERKTE", fill=(4, 10, 18, 255), font=f_badge)

    img.save(str(out_png), "PNG")


def make_9x16_hud(ep_badge: str, out_png: Path):
    W, H = 1080, 1920
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f_brand = load_font("arialbd.ttf", 28)
    f_badge = load_font("arialbd.ttf", 17)
    f_name = load_font("arialbd.ttf", 24)
    f_role = load_font("arial.ttf", 18)
    f_small = load_font("arialbd.ttf", 15)

    d.rectangle([0, 0, W, 96], fill=(5, 10, 20, 248))
    d.rectangle([0, 93, W, 97], fill=(0, 212, 170, 255))
    d.rectangle([0, 0, 260, 93], fill=(0, 212, 170, 255))
    d.text((24, 30), "NUR FINANCE", fill=(4, 10, 18, 255), font=f_brand)
    d.rounded_rectangle([278, 26, 376, 68], radius=5, fill=(220, 38, 38, 255))
    d.ellipse([290, 40, 304, 54], fill=(255, 255, 255, 255))
    d.text((312, 35), "LIVE", fill=(255, 255, 255, 255), font=f_badge)
    d.text((394, 35), ep_badge, fill=(230, 242, 255, 255), font=f_badge)

    d.rounded_rectangle([24, 114, 1056, 854], radius=10, outline=(0, 212, 255, 220), width=3)
    d.rounded_rectangle([24, 970, 1056, 1690], radius=10, outline=(0, 212, 170, 220), width=3)

    d.rounded_rectangle([42, 1598, 760, 1672], radius=8, fill=(5, 11, 22, 232), outline=(0, 212, 170, 210), width=2)
    d.rectangle([42, 1598, 52, 1672], fill=(0, 212, 170, 255))
    d.text((68, 1608), "KATHARINA VOGT  //  NUR FINANCE DE", fill=(255, 255, 255, 255), font=f_name)
    d.text((68, 1640), "Frankfurt Sovereign Desk  |  nurfinans.com", fill=(0, 225, 185, 255), font=f_role)

    d.rectangle([0, 1708, W, 1768], fill=(4, 8, 16, 250))
    d.rectangle([0, 1708, W, 1711], fill=(0, 212, 170, 255))
    d.rectangle([0, 1711, 180, 1768], fill=(0, 212, 170, 255))
    d.text((20, 1729), "MAERKTE", fill=(4, 10, 18, 255), font=f_badge)
    d.text((28, 1785), "C2PA 2.1 KI-gestuetzte Sendung  |  Reine Marktinformation (§32 KWG)", fill=(135, 165, 200, 220), font=f_small)
    img.save(str(out_png), "PNG")


def scene_filter(idx: int, scene_key: str, w: int, h: int, label: str) -> str:
    _, crop_str, mode = SCENE_VIDEO_MAP[scene_key]
    if mode == "increase":
        return f"[{idx}:v]fps=25,{crop_str},scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}[{label}];"
    return f"[{idx}:v]fps=25,{crop_str},scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color=#070c18[{label}];"


def render_episode(ep_dir: Path, ticker16: Path, cw16: int, ticker9: Path, cw9: int):
    tl = json.loads((ep_dir / "timeline.json").read_text(encoding="utf-8"))
    ep_id = tl["id"]
    ep_badge = tl["episodeBadge"]
    dur = float(tl["totalDurationSec"])
    segs = tl["segments"]
    master_wav = ep_dir / "master.wav"
    srt_path = ep_dir / "captions.srt"

    ep_work = WORK / ep_id
    ep_work.mkdir(parents=True, exist_ok=True)

    # 1. GPU Wav2Lip-GAN real syllable-accurate lip-sync on Katharina Vogt!
    synced_anchor = ep_work / "katharina_lipsynced.mp4"
    if not synced_anchor.exists() or synced_anchor.stat().st_size < 100_000:
        sync_video_with_audio(ROOT / "public" / "katharina_office.mp4", master_wav, synced_anchor, fps=25.0)
    else:
        print(f"  [REUSE LIPSYNC] {synced_anchor.name}")

    left_key, left_label = EPISODE_LEFT_MAP[ep_id]
    left_mp4 = SCENE_VIDEO_MAP[left_key][0]
    s0_key, s1_key = segs[0]["scene"], segs[1]["scene"]
    s0_mp4, s1_mp4 = SCENE_VIDEO_MAP[s0_key][0], SCENE_VIDEO_MAP[s1_key][0]
    t_split = float(segs[1]["start"])

    # 2. 16:9 YouTube Master
    hud0 = ep_work / "hud16_0.png"
    hud1 = ep_work / "hud16_1.png"
    make_16x9_hud(ep_badge, left_label, segs[0]["rightLabel"], segs[0]["headline"], segs[0]["subline"], hud0)
    make_16x9_hud(ep_badge, left_label, segs[1]["rightLabel"], segs[1]["headline"], segs[1]["subline"], hud1)

    ass16 = ep_work / "subs16.ass"
    srt_to_ass(srt_path, ass16, 1920, 1080, 29, 250, max_chars=82)

    out_16 = OUT_SERIES / f"{ep_id}_16x9_YouTube.mp4"
    cmd16 = [
        "ffmpeg", "-y",
        "-i", str(synced_anchor),
        "-stream_loop", "-1", "-i", str(left_mp4),
        "-stream_loop", "-1", "-i", str(s0_mp4),
        "-stream_loop", "-1", "-i", str(s1_mp4),
        "-loop", "1", "-i", str(ticker16),
        "-loop", "1", "-i", str(hud0),
        "-loop", "1", "-i", str(hud1),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1920x1080:r=25:d={dur:.2f}[base];"
            + scene_filter(1, left_key, 620, 620, "left_v")
            + scene_filter(2, s0_key, 620, 620, "r0_v")
            + scene_filter(3, s1_key, 620, 620, "r1_v")
            + "[base][left_v]overlay=28:108[a1];"
            + f"[a1][r0_v]overlay=1272:108:enable='lt(t,{t_split:.2f})'[a2];"
            + f"[a2][r1_v]overlay=1272:108:enable='gte(t,{t_split:.2f})'[a3];"
            + "[0:v]fps=25,crop=960:1080:660:0,scale=580:654:force_original_aspect_ratio=increase,crop=580:654[anch];"
            + "[a3][anch]overlay=670:74[a4];"
            + f"[a4][5:v]overlay=0:0:enable='lt(t,{t_split:.2f})'[h0];"
            + f"[h0][6:v]overlay=0:0:enable='gte(t,{t_split:.2f})'[h1];"
            + "[4:v]fps=25[tick];"
            + f"[h1][tick]overlay=x='178-mod(t*135,{cw16})':y=1020[wt];"
            + "color=c=#00d4aa:s=178x61[mask];"
            + "[wt][mask]overlay=0:1019[mk];"
            + f"[mk]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='LIVE MAERKTE':fontcolor=#040a12:fontsize=16:x=20:y=1042,ass='{escape_ff(ass16)}'[vout]"
        ),
        "-map", "[vout]", "-map", "7:a",
        "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart",
        str(out_16),
    ]
    r16 = subprocess.run(cmd16, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r16.returncode != 0:
        raise RuntimeError(f"{ep_id} 16:9 failed:\n{r16.stderr[-2000:]}")
    print(f"  [16:9 OK] {out_16.name} ({out_16.stat().st_size / (1024*1024):.2f} MB)")

    # 3. 9:16 TikTok / Instagram Reels / Shorts
    hud9 = ep_work / "hud9.png"
    make_9x16_hud(ep_badge, hud9)
    ass9 = ep_work / "subs9.ass"
    srt_to_ass(srt_path, ass9, 1080, 1920, 30, 962, max_chars=46)

    out_9 = OUT_SERIES / f"{ep_id}_9x16_TikTok_Reels.mp4"
    cmd9 = [
        "ffmpeg", "-y",
        "-i", str(synced_anchor),
        "-stream_loop", "-1", "-i", str(s0_mp4),
        "-stream_loop", "-1", "-i", str(s1_mp4),
        "-loop", "1", "-i", str(ticker9),
        "-loop", "1", "-i", str(hud9),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1080x1920:r=25:d={dur:.2f}[base];"
            + scene_filter(1, s0_key, 1032, 740, "t0_v")
            + scene_filter(2, s1_key, 1032, 740, "t1_v")
            + f"[base][t0_v]overlay=24:114:enable='lt(t,{t_split:.2f})'[b1];"
            + f"[b1][t1_v]overlay=24:114:enable='gte(t,{t_split:.2f})'[b2];"
            + "[0:v]fps=25,crop=1540:1080:380:0,scale=1032:720:force_original_aspect_ratio=increase,crop=1032:720[anch];"
            + "[b2][anch]overlay=24:970[b3];"
            + "[b3][4:v]overlay=0:0[b4];"
            + "[3:v]fps=25[tick];"
            + f"[b4][tick]overlay=x='180-mod(t*140,{cw9})':y=1712[wt];"
            + "color=c=#00d4aa:s=180x57[mask];"
            + "[wt][mask]overlay=0:1711[mk];"
            + f"[mk]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='MAERKTE':fontcolor=#040a12:fontsize=18:x=24:y=1731,ass='{escape_ff(ass9)}'[vout]"
        ),
        "-map", "[vout]", "-map", "5:a",
        "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart",
        str(out_9),
    ]
    r9 = subprocess.run(cmd9, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r9.returncode != 0:
        raise RuntimeError(f"{ep_id} 9:16 failed:\n{r9.stderr[-2000:]}")
    print(f"  [9:16 OK] {out_9.name} ({out_9.stat().st_size / (1024*1024):.2f} MB)")

    # Visual QA frames at 1.0s (opening check) and t_split + 4s (second scene check)
    for sec, tag in [(1.0, "start"), (round(t_split + 4.0, 1), "mid")]:
        subprocess.run(
            ["ffmpeg", "-y", "-ss", str(sec), "-i", str(out_16), "-vframes", "1", str(ep_work / f"qa16_{tag}.png")],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )


def main():
    ticker16, cw16 = make_ticker(58, 21)
    ticker9, cw9 = make_ticker(54, 22)
    for ep_dir in sorted(AUDIO_SER.iterdir()):
        if ep_dir.is_dir() and (ep_dir / "timeline.json").exists():
            print(f"\n=== PRODUCING {ep_dir.name} (GPU LIP-SYNC + 16:9 & 9:16) ===")
            render_episode(ep_dir, ticker16, cw16, ticker9, cw9)
    print(f"\nALL 4 EPISODES (8 VIDEOS) COMPLETE -> {OUT_SERIES}")


if __name__ == "__main__":
    main()

