#!/usr/bin/env python3
"""
NUR Finance Deutschland (Frankfurt Desk) — Zero-Blank German Bloomberg Studio Compositor
Renders BOTH:
  - Desktop/NUR_Bloomberg_Live_Terminal_Demo_DE_16x9.mp4 (1920x1080 30fps YouTube/LinkedIn)
  - Desktop/NUR_Bloomberg_Live_Terminal_Demo_DE_9x16.mp4 (1080x1920 30fps TikTok/Reels/Shorts)
Features:
  - 15s-warmed, trimmed zero-blank live captures (frame 00:00.00 is 100% loaded & moving!)
  - Native German HD voice (de-DE-SeraphinaMultilingualNeural, -14 LUFS broadcast mastered)
  - Photorealistic emerald-green-eyed European Executive Anchor with subtle cinema zoom + live audio waveform
  - Full German Bloomberg HUD, scene-synced headlines, exact PlayRes ASS captions, scrolling DAX/Global ticker
"""

import json
import os
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
STUDIO = Path(__file__).resolve().parent
CAPTURES = STUDIO / "captures_de"
AUDIO_DIR = STUDIO / "audio_de"
WORK = STUDIO / "work_de"
WORK.mkdir(parents=True, exist_ok=True)
DESKTOP = Path.home() / "Desktop"


def load_font(name: str, size: int):
    for p in [f"C:/Windows/Fonts/{name}", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def escape_ffmpeg_path(p: Path) -> str:
    return str(p).replace("\\", "/").replace(":", "\\:")


def srt_to_exact_ass(
    srt_path: Path,
    ass_path: Path,
    play_w: int,
    play_h: int,
    font_size: int,
    margin_v: int,
    alignment: int = 2,
):
    raw = srt_path.read_text(encoding="utf-8").strip()
    blocks = [b.strip() for b in raw.split("\n\n") if b.strip()]

    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        f"PlayResX: {play_w}\n"
        f"PlayResY: {play_h}\n"
        "WrapStyle: 2\n"
        "ScaledBorderAndShadow: yes\n\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Broadcast,Arial,{font_size},&H00FFFFFF,&H0000D4AA,&H0008101E,&HB0040814,-1,0,0,0,100,100,0,0,3,8,0,{alignment},48,48,{margin_v},1\n\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )

    def to_ass_time(ts: str) -> str:
        ts = ts.strip().replace(",", ".")
        parts = ts.split(":")
        h = int(parts[0])
        m = parts[1]
        s_parts = parts[2].split(".")
        cs = (s_parts[1] + "00")[:2]
        return f"{h}:{m}:{s_parts[0]}.{cs}"

    events = []
    for blk in blocks:
        lines = blk.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        t_start, t_end = lines[1].split("-->")
        txt = " ".join(lines[2:]).replace("{", "(").replace("}", ")")
        events.append(f"Dialogue: 0,{to_ass_time(t_start)},{to_ass_time(t_end)},Broadcast,,0,0,0,,{txt}")

    ass_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")


def make_german_ticker_strip(height: int = 58, font_size: int = 21) -> tuple[Path, int]:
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
        ("HORMUS RISIKO", "75 bps", "ERHOEHT", (245, 158, 11)),
        ("NURFINANS.COM", "LIVE TERMINAL", "C2PA 2.1", (0, 212, 170)),
    ]
    f_sym = load_font("arialbd.ttf", font_size)
    f_val = load_font("arial.ttf", font_size)

    tmp = ImageDraw.Draw(Image.new("RGBA", (10, 10)))
    cycle_w = 0
    for sym, val, chg, _ in items:
        cycle_w += int(tmp.textlength(sym, font=f_sym)) + 12
        cycle_w += int(tmp.textlength(val, font=f_val)) + 12
        cycle_w += int(tmp.textlength(chg, font=f_sym)) + 48

    img = Image.new("RGBA", (cycle_w * 3, height), (4, 8, 18, 0))
    d = ImageDraw.Draw(img)
    y_txt = (height - font_size) // 2 - 2

    for rep in range(3):
        x = rep * cycle_w + 10
        for sym, val, chg, col in items:
            d.text((x, y_txt), sym, fill=(240, 246, 255, 255), font=f_sym)
            x += int(d.textlength(sym, font=f_sym)) + 12
            d.text((x, y_txt), val, fill=(200, 215, 235, 255), font=f_val)
            x += int(d.textlength(val, font=f_val)) + 12
            d.text((x, y_txt), chg, fill=(*col, 255), font=f_sym)
            x += int(d.textlength(chg, font=f_sym)) + 20
            d.ellipse([x, height // 2 - 3, x + 6, height // 2 + 3], fill=(0, 212, 170, 180))
            x += 28

    out_png = WORK / f"ticker_de_{height}.png"
    img.save(str(out_png), "PNG")
    return out_png, cycle_w


def make_16x9_hud_de(headline: str, subline: str, right_label: str, out_png: Path):
    W, H = 1920, 1080
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    f_brand = load_font("arialbd.ttf", 26)
    f_hdr = load_font("arialbd.ttf", 20)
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
    d.text((326, 19), "NUR FINANCE DEUTSCHLAND  |  FRANKFURT DESK TELEMETRIE", fill=(235, 244, 255, 255), font=f_hdr)
    d.text((1445, 22), "C2PA 2.1 VERIFIZIERT  |  EU AI ACT ART. 50", fill=(130, 165, 200, 255), font=f_badge)

    # Left screen header & border
    d.rounded_rectangle([28, 74, 648, 104], radius=4, fill=(8, 18, 36, 240), outline=(0, 212, 255, 220), width=1)
    d.ellipse([40, 84, 50, 94], fill=(0, 212, 255, 255))
    d.text((58, 81), "NUR EARTH 3D  //  SATELLITEN- & SEEWEG-RADAR", fill=(0, 220, 255, 255), font=f_panel)
    d.rounded_rectangle([28, 108, 648, 728], radius=6, outline=(0, 212, 255, 190), width=2)

    # Center Anchor border & nameplate
    d.rounded_rectangle([670, 74, 1250, 728], radius=8, outline=(0, 212, 170, 220), width=2)
    d.rounded_rectangle([684, 658, 1236, 718], radius=6, fill=(5, 11, 22, 232), outline=(0, 212, 170, 200), width=1)
    d.rectangle([684, 658, 692, 718], fill=(0, 212, 170, 255))
    d.text((706, 665), "KATHARINA VOGT  //  CHEFMODERATORIN", fill=(255, 255, 255, 255), font=f_name)
    d.text((706, 691), "NUR Finance Frankfurt Desk  |  DAX 40 & Makro-Analyse", fill=(0, 225, 185, 255), font=f_role)

    # Right screen header & border
    d.rounded_rectangle([1272, 74, 1892, 104], radius=4, fill=(8, 18, 36, 240), outline=(16, 220, 130, 220), width=1)
    d.ellipse([1284, 84, 1294, 94], fill=(16, 220, 130, 255))
    d.text((1302, 81), right_label, fill=(40, 245, 155, 255), font=f_panel)
    d.rounded_rectangle([1272, 108, 1892, 728], radius=6, outline=(16, 220, 130, 190), width=2)

    # Lower-third Chyron (y=835..990)
    d.rectangle([28, 835, 330, 865], fill=(220, 38, 38, 255))
    d.text((44, 842), "NUR FRANKFURT BRIEFING", fill=(255, 255, 255, 255), font=f_badge)

    d.rectangle([28, 865, 1892, 990], fill=(6, 12, 24, 242), outline=(28, 56, 94, 255), width=2)
    d.rectangle([28, 865, 40, 990], fill=(0, 212, 170, 255))
    d.text((60, 880), headline, fill=(255, 255, 255, 255), font=f_hl)
    d.text((60, 932), subline, fill=(165, 200, 235, 255), font=f_sub)

    # Bottom ticker bar
    d.rectangle([0, 1016, W, 1080], fill=(4, 8, 16, 252))
    d.rectangle([0, 1016, W, 1019], fill=(0, 212, 170, 255))
    d.rectangle([0, 1019, 178, 1080], fill=(0, 212, 170, 255))
    d.text((18, 1038), "LIVE MAERKTE", fill=(4, 10, 18, 255), font=f_badge)

    img.save(str(out_png), "PNG")


def make_9x16_hud_de(out_png: Path):
    W, H = 1080, 1920
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    f_brand = load_font("arialbd.ttf", 28)
    f_badge = load_font("arialbd.ttf", 18)
    f_name = load_font("arialbd.ttf", 24)
    f_role = load_font("arial.ttf", 18)
    f_small = load_font("arialbd.ttf", 15)

    d.rectangle([0, 0, W, 96], fill=(5, 10, 20, 248))
    d.rectangle([0, 93, W, 97], fill=(0, 212, 170, 255))
    d.rectangle([0, 0, 260, 93], fill=(0, 212, 170, 255))
    d.text((24, 30), "NUR FINANCE", fill=(4, 10, 18, 255), font=f_brand)
    d.rounded_rectangle([282, 26, 386, 68], radius=5, fill=(220, 38, 38, 255))
    d.ellipse([295, 40, 309, 54], fill=(255, 255, 255, 255))
    d.text((318, 35), "LIVE", fill=(255, 255, 255, 255), font=f_badge)
    d.text((408, 34), "FRANKFURT DESK  |  3D + CHARTS", fill=(230, 242, 255, 255), font=f_badge)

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


def build_animated_anchor_clip(portrait_jpg: Path, out_mp4: Path, w: int, h: int, dur: float):
    """Creates ultra-smooth cinema camera breathing/drift motion from our photorealistic green-eyed anchor portrait."""
    # Pre-scale high-res portrait cleanly with chest-to-head framing (top bias so face & emerald eyes stay center-upper)
    src = Image.open(portrait_jpg).convert("RGB")
    sw, sh = src.size
    target_ratio = w / h
    crop_w = sw
    crop_h = int(sw / target_ratio)
    if crop_h > sh:
        crop_h = sh
        crop_w = int(sh * target_ratio)
    x0 = (sw - crop_w) // 2
    y0 = max(0, int((sh - crop_h) * 0.14))  # Keep face & emerald eyes nicely framed near upper-third
    cropped = src.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize((w * 2, h * 2), Image.LANCZOS)
    prepped = WORK / f"anchor_prepped_{w}x{h}.png"
    cropped.save(str(prepped), "PNG")

    total_frames = int(dur * 30) + 30
    # Smooth sine breathing zoom (1.00 -> 1.045 -> 1.00 over 12s cycle) for broadcast studio camera feel
    cmd = [
        "ffmpeg", "-y",
        "-loop", "1", "-i", str(prepped),
        "-vf",
        f"zoompan=z='1.02+0.025*sin(on*2*PI/360)':x='iw/2-(iw/zoom/2)+sin(on*2*PI/480)*10':y='ih/2-(ih/zoom/2)':d={total_frames}:s={w}x{h}:fps=30",
        "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def render_16x9_de(anchor_mp4: Path, earth_mp4: Path, charts_mp4: Path, vert_mp4: Path, master_wav: Path, srt_path: Path, timeline: dict, out_mp4: Path):
    dur = float(timeline["totalDurationSec"])
    segs = timeline["segments"]
    t_vert = segs[3]["start"] if len(segs) >= 4 else dur * 0.70

    right_labels = [
        "LIVE NUR TERMINAL  //  SAP.DE (DAX 40) 60-FPS-CHART",
        "LIVE NUR TERMINAL  //  SAP.DE (DAX 40) 60-FPS-CHART",
        "LIVE NUR TERMINAL  //  SAP.DE (DAX 40) 60-FPS-CHART",
        "SOVEREIGN VERTICALS  //  ESG · DORA · FRANKFURT RE",
    ]
    hud_files = []
    for i, seg in enumerate(segs):
        hp = WORK / f"hud_de_16x9_s{i}.png"
        make_16x9_hud_de(seg["headline"], seg["subline"], right_labels[i], hp)
        hud_files.append((hp, seg["start"], seg["end"]))

    ticker_png, cycle_w = make_german_ticker_strip(height=58, font_size=21)
    ass_path = WORK / "subs_de_16x9.ass"
    srt_to_exact_ass(srt_path, ass_path, 1920, 1080, font_size=35, margin_v=272, alignment=2)
    ass_esc = escape_ffmpeg_path(ass_path)

    cmd = [
        "ffmpeg", "-y",
        "-i", str(anchor_mp4),
        "-stream_loop", "-1", "-i", str(earth_mp4),
        "-stream_loop", "-1", "-i", str(charts_mp4),
        "-stream_loop", "-1", "-i", str(vert_mp4),
        "-loop", "1", "-i", str(ticker_png),
        "-loop", "1", "-i", str(hud_files[0][0]),
        "-loop", "1", "-i", str(hud_files[1][0]),
        "-loop", "1", "-i", str(hud_files[2][0]),
        "-loop", "1", "-i", str(hud_files[3][0]),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1920x1080:r=30:d={dur:.2f}[base];"
            "[1:v]fps=30,crop=750:395:35:452,scale=620:620:force_original_aspect_ratio=increase,crop=620:620[earth_v];"
            "[base][earth_v]overlay=28:108[s1];"
            "[2:v]fps=30,crop=1145:610:270:96,scale=620:620:force_original_aspect_ratio=decrease,pad=620:620:(ow-iw)/2:(oh-ih)/2:color=#070c18[chart_v];"
            "[3:v]fps=30,crop=1400:750:20:85,scale=620:620:force_original_aspect_ratio=decrease,pad=620:620:(ow-iw)/2:(oh-ih)/2:color=#070c18[vert_v];"
            f"[s1][chart_v]overlay=1272:108:enable='lt(t,{t_vert:.2f})'[s2];"
            f"[s2][vert_v]overlay=1272:108:enable='gte(t,{t_vert:.2f})'[s3];"
            "[0:v]fps=30[anch_v];"
            "[s3][anch_v]overlay=670:74[s4];"
            # Live audio-reactive studio voice equalizer bar inside top-right of anchor frame
            "[9:a]showwaves=s=140x28:mode=cline:colors=#00d4aa@0.85:rate=30,format=rgba[wave];"
            "[s4][wave]overlay=1096:676[s5];"
            f"[s5][5:v]overlay=0:0:enable='lt(t,{hud_files[0][2]:.2f})'[h0];"
            f"[h0][6:v]overlay=0:0:enable='between(t,{hud_files[1][1]:.2f},{hud_files[1][2]:.2f})'[h1];"
            f"[h1][7:v]overlay=0:0:enable='between(t,{hud_files[2][1]:.2f},{hud_files[2][2]:.2f})'[h2];"
            f"[h2][8:v]overlay=0:0:enable='gte(t,{hud_files[3][1]:.2f})'[h3];"
            "[4:v]fps=30[tick];"
            f"[h3][tick]overlay=x='178-mod(t*135,{cycle_w})':y=1020[with_tick];"
            "color=c=#00d4aa:s=178x61[mask];"
            "[with_tick][mask]overlay=0:1019[masked];"
            f"[masked]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='LIVE MAERKTE':fontcolor=#040a12:fontsize=16:x=20:y=1042,"
            f"ass='{ass_esc}'[vout]"
        ),
        "-map", "[vout]",
        "-map", "9:a",
        "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DE 16:9 FFmpeg failed:\n{res.stderr[-2500:]}")


def render_9x16_de(anchor_mp4: Path, earth_mp4: Path, charts_mp4: Path, vert_mp4: Path, master_wav: Path, srt_path: Path, timeline: dict, out_mp4: Path):
    dur = float(timeline["totalDurationSec"])
    segs = timeline["segments"]
    t_charts = segs[2]["start"] if len(segs) >= 3 else dur * 0.42
    t_vert = segs[3]["start"] if len(segs) >= 4 else dur * 0.70

    hud_png = WORK / "hud_de_9x16.png"
    make_9x16_hud_de(hud_png)
    ticker_png, cycle_w = make_german_ticker_strip(height=54, font_size=22)
    ass_path = WORK / "subs_de_9x16.ass"
    srt_to_exact_ass(srt_path, ass_path, 1080, 1920, font_size=37, margin_v=984, alignment=2)
    ass_esc = escape_ffmpeg_path(ass_path)

    cmd = [
        "ffmpeg", "-y",
        "-i", str(anchor_mp4),
        "-stream_loop", "-1", "-i", str(earth_mp4),
        "-stream_loop", "-1", "-i", str(charts_mp4),
        "-stream_loop", "-1", "-i", str(vert_mp4),
        "-loop", "1", "-i", str(ticker_png),
        "-loop", "1", "-i", str(hud_png),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1080x1920:r=30:d={dur:.2f}[base];"
            "[1:v]fps=30,crop=750:395:35:452,scale=1032:740:force_original_aspect_ratio=increase,crop=1032:740[earth_v];"
            "[2:v]fps=30,crop=1145:610:270:96,scale=1032:740:force_original_aspect_ratio=decrease,pad=1032:740:(ow-iw)/2:(oh-ih)/2:color=#070c18[chart_v];"
            "[3:v]fps=30,crop=1400:750:20:85,scale=1032:740:force_original_aspect_ratio=decrease,pad=1032:740:(ow-iw)/2:(oh-ih)/2:color=#070c18[vert_v];"
            f"[base][earth_v]overlay=24:114:enable='lt(t,{t_charts:.2f})'[t1];"
            f"[t1][chart_v]overlay=24:114:enable='between(t,{t_charts:.2f},{t_vert:.2f})'[t2];"
            f"[t2][vert_v]overlay=24:114:enable='gte(t,{t_vert:.2f})'[t3];"
            "[0:v]fps=30[anch_v];"
            "[t3][anch_v]overlay=24:970[t4];"
            "[t4][5:v]overlay=0:0[t5];"
            "[6:a]showwaves=s=180x36:mode=cline:colors=#00d4aa@0.85:rate=30,format=rgba[wave];"
            "[t5][wave]overlay=854:1616[t6];"
            "[4:v]fps=30[tick];"
            f"[t6][tick]overlay=x='180-mod(t*140,{cycle_w})':y=1712[with_tick];"
            "color=c=#00d4aa:s=180x57[mask];"
            "[with_tick][mask]overlay=0:1711[masked];"
            f"[masked]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='MAERKTE':fontcolor=#040a12:fontsize=18:x=24:y=1731,"
            f"ass='{ass_esc}'[vout]"
        ),
        "-map", "[vout]",
        "-map", "6:a",
        "-t", f"{dur:.2f}",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"DE 9:16 FFmpeg failed:\n{res.stderr[-2500:]}")


def main():
    timeline = json.loads((AUDIO_DIR / "timeline_de.json").read_text(encoding="utf-8"))
    dur = float(timeline["totalDurationSec"])
    master_wav = AUDIO_DIR / "katharina_de_master.wav"
    srt_path = AUDIO_DIR / "katharina_de.srt"
    portrait = ROOT / "public" / "images" / "studio" / "elena_vance.jpg"

    anch_16x9 = WORK / "anchor_de_16x9.mp4"
    anch_9x16 = WORK / "anchor_de_9x16.mp4"
    print("[1/4] Building cinema studio motion clips for emerald-eyed anchor...")
    build_animated_anchor_clip(portrait, anch_16x9, 580, 654, dur)
    build_animated_anchor_clip(portrait, anch_9x16, 1032, 720, dur)

    out_16x9 = DESKTOP / "NUR_Bloomberg_Live_Terminal_Demo_DE_16x9.mp4"
    out_9x16 = DESKTOP / "NUR_Bloomberg_Live_Terminal_Demo_DE_9x16.mp4"

    print("[2/4] Rendering German 16:9 YouTube Master (zero-blank 1920x1080 30fps)...")
    render_16x9_de(
        anch_16x9,
        CAPTURES / "earth_de_clean.mp4",
        CAPTURES / "charts_de_clean.mp4",
        CAPTURES / "verticals_de_clean.mp4",
        master_wav,
        srt_path,
        timeline,
        out_16x9,
    )
    print(f"  -> {out_16x9} ({out_16x9.stat().st_size / (1024*1024):.2f} MB)")

    print("[3/4] Rendering German 9:16 TikTok/Reels/Shorts Master (zero-blank 1080x1920 30fps)...")
    render_9x16_de(
        anch_9x16,
        CAPTURES / "earth_de_clean.mp4",
        CAPTURES / "charts_de_clean.mp4",
        CAPTURES / "verticals_de_clean.mp4",
        master_wav,
        srt_path,
        timeline,
        out_9x16,
    )
    print(f"  -> {out_9x16} ({out_9x16.stat().st_size / (1024*1024):.2f} MB)")

    print("[4/4] Extracting QA frames at 0.5s (zero-blank check!), 35s, and 58s...")
    for label, mp4 in [("de_16x9", out_16x9), ("de_9x16", out_9x16)]:
        for sec in [0.5, 35, 58]:
            png = WORK / f"qa_{label}_{str(sec).replace('.','p')}s.png"
            subprocess.run(
                ["ffmpeg", "-y", "-ss", str(sec), "-i", str(mp4), "-vframes", "1", str(png)],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
    print("GERMAN FLAGSHIP BROADCAST COMPLETE!")


if __name__ == "__main__":
    main()

