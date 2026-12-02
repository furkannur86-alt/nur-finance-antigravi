#!/usr/bin/env python3
"""
NUR Finance — Bloomberg-Grade Flagship Broadcast Compositor (16:9 YouTube + 9:16 TikTok/Shorts)
Combines:
  - Seamless ping-pong looped Studio Anchor (public/abigail_office.mp4)
  - Live GPU-captured 3D NUR Earth Satellite Globe (captures/nur_earth_3d.webm)
  - Live GPU-captured NUR Finance Terminal NVDA Candlestick Chart (captures/nur_terminal_charts.webm)
  - Live GPU-captured Sovereign Institutional Verticals (captures/nur_terminal_verticals.webm)
  - Kokoro-82M mastered broadcast human voiceover + subtle newsroom ambient bed (-14 LUFS)
  - Smoothly scrolling Bloomberg market ticker + scene-synced lower-third headlines + crisp captions
"""

import json
import os
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
STUDIO = Path(__file__).resolve().parent
CAPTURES = STUDIO / "captures"
AUDIO_DIR = STUDIO / "audio"
WORK = STUDIO / "work"
WORK.mkdir(parents=True, exist_ok=True)
DESKTOP = Path.home() / "Desktop"


def load_font(name: str, size: int):
    for p in [f"C:/Windows/Fonts/{name}", "C:/Windows/Fonts/arialbd.ttf", "C:/Windows/Fonts/arial.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def build_pingpong_anchor(src_mp4: Path, out_mp4: Path):
    """Creates a seamless forward+reverse anchor loop with zero jump cuts."""
    cmd = [
        "ffmpeg", "-y",
        "-i", str(src_mp4),
        "-filter_complex",
        "[0:v]trim=start=0.15:end=5.20,setpts=PTS-STARTPTS,fps=30[fwd];"
        "[0:v]trim=start=0.15:end=5.20,setpts=PTS-STARTPTS,reverse,fps=30[rev];"
        "[fwd][rev]concat=n=2:v=1:a=0[v]",
        "-map", "[v]",
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def make_scrolling_ticker_strip(height: int = 56, font_size: int = 22) -> tuple[Path, int]:
    """Generates a wide RGBA ticker strip image for smooth FFmpeg horizontal scrolling."""
    items = [
        ("S&P 500", "7,397.7", "+0.72%", (16, 220, 130)),
        ("NVDA", "$151.50", "+2.45%", (16, 220, 130)),
        ("DAX 40", "25,777.5", "+1.59%", (16, 220, 130)),
        ("BIST 100", "10,240.5", "+1.32%", (16, 220, 130)),
        ("NIKKEI", "60,632.7", "-0.18%", (248, 82, 102)),
        ("BTC/USD", "$59,566", "+1.84%", (16, 220, 130)),
        ("BRENT", "$78.40", "+1.12%", (16, 220, 130)),
        ("US 10Y", "4.38%", "-2 bps", (56, 189, 248)),
        ("VIX", "19.27", "-1.40%", (56, 189, 248)),
        ("HORMUZ WAR RISK", "75 bps", "ELEVATED", (245, 158, 11)),
        ("NURFINANS.COM", "LIVE TERMINAL", "C2PA 2.1", (0, 212, 170)),
    ]
    f_sym = load_font("arialbd.ttf", font_size)
    f_val = load_font("arial.ttf", font_size)

    # Measure single cycle width
    tmp_img = Image.new("RGBA", (10, 10))
    tmp_d = ImageDraw.Draw(tmp_img)
    cycle_w = 0
    for sym, val, chg, _ in items:
        cycle_w += int(tmp_d.textlength(sym, font=f_sym)) + 12
        cycle_w += int(tmp_d.textlength(val, font=f_val)) + 12
        cycle_w += int(tmp_d.textlength(chg, font=f_sym)) + 48

    strip_w = cycle_w * 3
    img = Image.new("RGBA", (strip_w, height), (4, 8, 18, 0))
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

    out_png = WORK / f"ticker_strip_{height}.png"
    img.save(str(out_png), "PNG")
    return out_png, cycle_w


def make_16x9_hud_frame(headline: str, subline: str, right_label: str, out_png: Path):
    """Creates crisp, zero-tofu vector Bloomberg TV overlay for 1920x1080."""
    W, H = 1920, 1080
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    f_brand = load_font("arialbd.ttf", 26)
    f_hdr = load_font("arialbd.ttf", 20)
    f_badge = load_font("arialbd.ttf", 15)
    f_panel = load_font("arialbd.ttf", 14)
    f_name = load_font("arialbd.ttf", 19)
    f_role = load_font("arial.ttf", 14)
    f_hl = load_font("arialbd.ttf", 31)
    f_sub = load_font("arial.ttf", 19)

    # Top bar (0..62)
    d.rectangle([0, 0, W, 62], fill=(5, 10, 20, 245))
    d.rectangle([0, 60, W, 63], fill=(0, 212, 170, 255))
    # NUR teal brand block
    d.rectangle([0, 0, 212, 60], fill=(0, 212, 170, 255))
    d.text((18, 15), "NUR FINANCE", fill=(4, 10, 18, 255), font=f_brand)
    # LIVE badge
    d.rounded_rectangle([228, 15, 308, 46], radius=4, fill=(220, 38, 38, 255))
    d.ellipse([238, 25, 248, 35], fill=(255, 255, 255, 255))
    d.text((255, 21), "LIVE", fill=(255, 255, 255, 255), font=f_badge)
    d.text((326, 19), "SOVEREIGN TERMINAL BROADCAST  |  NEW YORK & FRANKFURT DESK", fill=(235, 244, 255, 255), font=f_hdr)
    d.text((1465, 22), "C2PA 2.1 VERIFIED  |  EU AI ACT ART. 50", fill=(130, 165, 200, 255), font=f_badge)

    # Panel frames + headers
    # Left screen: x=28..648, y=108..728
    d.rounded_rectangle([28, 74, 648, 104], radius=4, fill=(8, 18, 36, 240), outline=(0, 212, 255, 220), width=1)
    d.ellipse([40, 84, 50, 94], fill=(0, 212, 255, 255))
    d.text((58, 81), "NUR EARTH 3D  //  SATELLITE ORBITAL & CHOKEPOINTS", fill=(0, 220, 255, 255), font=f_panel)
    d.rounded_rectangle([28, 108, 648, 728], radius=6, outline=(0, 212, 255, 190), width=2)

    # Center Anchor stage: x=670..1250, y=74..728
    d.rounded_rectangle([670, 74, 1250, 728], radius=8, outline=(0, 212, 170, 210), width=2)
    # Anchor Nameplate inside bottom of center frame
    d.rounded_rectangle([684, 658, 1236, 718], radius=6, fill=(5, 11, 22, 232), outline=(0, 212, 170, 200), width=1)
    d.rectangle([684, 658, 692, 718], fill=(0, 212, 170, 255))
    d.text((706, 665), "ABIGAIL VANCE  //  CHIEF MARKET ANCHOR", fill=(255, 255, 255, 255), font=f_name)
    d.text((706, 691), "NUR Finance Global Executive Desk  |  Institutional Telemetry", fill=(0, 225, 185, 255), font=f_role)

    # Right screen: x=1272..1892, y=108..728
    d.rounded_rectangle([1272, 74, 1892, 104], radius=4, fill=(8, 18, 36, 240), outline=(16, 220, 130, 220), width=1)
    d.ellipse([1284, 84, 1294, 94], fill=(16, 220, 130, 255))
    d.text((1302, 81), right_label, fill=(40, 245, 155, 255), font=f_panel)
    d.rounded_rectangle([1272, 108, 1892, 728], radius=6, outline=(16, 220, 130, 190), width=2)

    # Lower-third TV Chyron (y=835..992) — leaves clean gap y=735..830 for broadcast subtitles!
    d.rectangle([28, 835, 310, 865], fill=(220, 38, 38, 255))
    d.text((44, 842), "NUR EXECUTIVE BRIEFING", fill=(255, 255, 255, 255), font=f_badge)

    d.rectangle([28, 865, 1892, 990], fill=(6, 12, 24, 242), outline=(28, 56, 94, 255), width=2)
    d.rectangle([28, 865, 40, 990], fill=(0, 212, 170, 255))
    d.text((60, 880), headline, fill=(255, 255, 255, 255), font=f_hl)
    d.text((60, 932), subline, fill=(165, 200, 235, 255), font=f_sub)

    # Bottom Ticker background (y=1016..1080)
    d.rectangle([0, 1016, W, 1080], fill=(4, 8, 16, 252))
    d.rectangle([0, 1016, W, 1019], fill=(0, 212, 170, 255))
    d.rectangle([0, 1019, 172, 1080], fill=(0, 212, 170, 255))
    d.text((22, 1038), "LIVE MARKETS", fill=(4, 10, 18, 255), font=f_badge)

    img.save(str(out_png), "PNG")


def make_9x16_hud_frame(out_png: Path):
    """Creates sleek Bloomberg vertical 9:16 mobile overlay for TikTok / Shorts / Reels."""
    W, H = 1080, 1920
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    f_brand = load_font("arialbd.ttf", 28)
    f_badge = load_font("arialbd.ttf", 18)
    f_name = load_font("arialbd.ttf", 24)
    f_role = load_font("arial.ttf", 18)
    f_small = load_font("arialbd.ttf", 15)

    # Top bar (0..96)
    d.rectangle([0, 0, W, 96], fill=(5, 10, 20, 248))
    d.rectangle([0, 93, W, 97], fill=(0, 212, 170, 255))
    d.rectangle([0, 0, 260, 93], fill=(0, 212, 170, 255))
    d.text((24, 30), "NUR FINANCE", fill=(4, 10, 18, 255), font=f_brand)
    d.rounded_rectangle([282, 26, 386, 68], radius=5, fill=(220, 38, 38, 255))
    d.ellipse([295, 40, 309, 54], fill=(255, 255, 255, 255))
    d.text((318, 35), "LIVE", fill=(255, 255, 255, 255), font=f_badge)
    d.text((408, 34), "SOVEREIGN TERMINAL  |  3D + CHARTS", fill=(230, 242, 255, 255), font=f_badge)

    # Top visual box border (x=24..1056, y=114..854)
    d.rounded_rectangle([24, 114, 1056, 854], radius=10, outline=(0, 212, 255, 220), width=3)

    # Bottom anchor box border (x=24..1056, y=970..1690)
    d.rounded_rectangle([24, 970, 1056, 1690], radius=10, outline=(0, 212, 170, 220), width=3)

    # Anchor nameplate at bottom of anchor frame
    d.rounded_rectangle([42, 1598, 720, 1672], radius=8, fill=(5, 11, 22, 232), outline=(0, 212, 170, 210), width=2)
    d.rectangle([42, 1598, 52, 1672], fill=(0, 212, 170, 255))
    d.text((68, 1608), "ABIGAIL VANCE  //  NUR FINANCE", fill=(255, 255, 255, 255), font=f_name)
    d.text((68, 1640), "Live Terminal Walkthrough  |  nurfinans.com", fill=(0, 225, 185, 255), font=f_role)

    # Ticker strip container (y=1708..1768) — safely above TikTok bottom UI!
    d.rectangle([0, 1708, W, 1768], fill=(4, 8, 16, 250))
    d.rectangle([0, 1708, W, 1711], fill=(0, 212, 170, 255))
    d.rectangle([0, 1711, 175, 1768], fill=(0, 212, 170, 255))
    d.text((22, 1729), "MARKETS", fill=(4, 10, 18, 255), font=f_badge)

    # Subtle bottom compliance strip
    d.text((28, 1785), "C2PA 2.1 AI-Assisted Broadcast  |  Informational Analytics Only (§32 KWG)", fill=(135, 165, 200, 220), font=f_small)

    img.save(str(out_png), "PNG")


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
    """Converts SRT to an ASS file with exact PlayResX/PlayResY pixel positioning."""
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
        # 00:00:12,345 -> 0:00:12.34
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


def render_16x9_master(
    anchor_loop: Path,
    earth_webm: Path,
    charts_webm: Path,
    verticals_webm: Path,
    master_wav: Path,
    srt_path: Path,
    timeline: dict,
    out_mp4: Path,
):
    dur = float(timeline["totalDurationSec"])
    segs = timeline["segments"]
    t_verticals_start = segs[3]["start"] if len(segs) >= 4 else dur * 0.68

    # Generate 4 scene-specific HUD overlays (instant switching synced to Abigail's speech)
    hud_files = []
    right_labels = [
        "LIVE NUR TERMINAL  //  NVDA 60 FPS CANDLESTICK CHART",
        "LIVE NUR TERMINAL  //  NVDA 60 FPS CANDLESTICK CHART",
        "LIVE NUR TERMINAL  //  NVDA 60 FPS CANDLESTICK CHART",
        "SOVEREIGN VERTICALS  //  SATELLITE, SUPPLY & INSURANCE",
    ]
    for i, seg in enumerate(segs):
        hp = WORK / f"hud_16x9_s{i}.png"
        make_16x9_hud_frame(seg["headline"], seg["subline"], right_labels[i], hp)
        hud_files.append((hp, seg["start"], seg["end"]))

    ticker_png, cycle_w = make_scrolling_ticker_strip(height=58, font_size=21)
    ass_16x9 = WORK / "subs_16x9.ass"
    # True 1080p coordinates: dark corridor between panels (y=728) and chyron (y=835) -> bottom margin = 272px
    srt_to_exact_ass(srt_path, ass_16x9, 1920, 1080, font_size=36, margin_v=272, alignment=2)
    ass_esc = escape_ffmpeg_path(ass_16x9)

    # Build FFmpeg filtergraph
    cmd = [
        "ffmpeg", "-y",
        "-stream_loop", "-1", "-i", str(anchor_loop),
        "-stream_loop", "-1", "-i", str(earth_webm),
        "-stream_loop", "-1", "-i", str(charts_webm),
        "-stream_loop", "-1", "-i", str(verticals_webm),
        "-loop", "1", "-i", str(ticker_png),
        "-loop", "1", "-i", str(hud_files[0][0]),
        "-loop", "1", "-i", str(hud_files[1][0]),
        "-loop", "1", "-i", str(hud_files[2][0]),
        "-loop", "1", "-i", str(hud_files[3][0]),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1920x1080:r=30:d={dur:.2f}[base];"
            # Left screen: clean 3D satellite globe crop (zero bottom webpage text)
            "[1:v]fps=30,crop=750:395:35:452,scale=620:620:force_original_aspect_ratio=increase,crop=620:620[earth_v];"
            "[base][earth_v]overlay=28:108:shortest=1[s1];"
            # Right screen: Live NVDA chart -> switches to Live Sovereign Verticals at t_verticals_start
            "[2:v]fps=30,crop=1145:610:270:96,scale=620:620:force_original_aspect_ratio=decrease,pad=620:620:(ow-iw)/2:(oh-ih)/2:color=#070c18[chart_v];"
            "[3:v]fps=30,crop=1400:750:20:85,scale=620:620:force_original_aspect_ratio=decrease,pad=620:620:(ow-iw)/2:(oh-ih)/2:color=#070c18[vert_v];"
            f"[s1][chart_v]overlay=1272:108:enable='lt(t,{t_verticals_start:.2f})'[s2];"
            f"[s2][vert_v]overlay=1272:108:enable='gte(t,{t_verticals_start:.2f})'[s3];"
            # Center Anchor: seamless Abigail in studio office
            "[0:v]fps=30,scale=580:654:force_original_aspect_ratio=increase,crop=580:654[anch_v];"
            "[s3][anch_v]overlay=670:74[s4];"
            # Scene-synced HUD overlays
            f"[s4][5:v]overlay=0:0:enable='lt(t,{hud_files[0][2]:.2f})'[h0];"
            f"[h0][6:v]overlay=0:0:enable='between(t,{hud_files[1][1]:.2f},{hud_files[1][2]:.2f})'[h1];"
            f"[h1][7:v]overlay=0:0:enable='between(t,{hud_files[2][1]:.2f},{hud_files[2][2]:.2f})'[h2];"
            f"[h2][8:v]overlay=0:0:enable='gte(t,{hud_files[3][1]:.2f})'[h3];"
            # Smoothly scrolling live market ticker across bottom bar (masked to x >= 172)
            "[4:v]fps=30[tick];"
            f"[h3][tick]overlay=x='172-mod(t*135,{cycle_w})':y=1020[with_tick];"
            "color=c=#00d4aa:s=172x61[mask];"
            "[with_tick][mask]overlay=0:1019[masked];"
            f"[masked]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='LIVE MARKETS':fontcolor=#040a12:fontsize=16:x=24:y=1042,"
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
        raise RuntimeError(f"16:9 FFmpeg failed:\n{res.stderr[-2500:]}")


def render_9x16_vertical(
    anchor_loop: Path,
    earth_webm: Path,
    charts_webm: Path,
    verticals_webm: Path,
    master_wav: Path,
    srt_path: Path,
    timeline: dict,
    out_mp4: Path,
):
    dur = float(timeline["totalDurationSec"])
    segs = timeline["segments"]
    t_charts = segs[2]["start"] if len(segs) >= 3 else dur * 0.42
    t_vert = segs[3]["start"] if len(segs) >= 4 else dur * 0.70

    hud_png = WORK / "hud_9x16.png"
    make_9x16_hud_frame(hud_png)
    ticker_png, cycle_w = make_scrolling_ticker_strip(height=54, font_size=22)
    ass_9x16 = WORK / "subs_9x16.ass"
    # True 1080x1920 coordinates: dark corridor between top visual (y=854) and anchor (y=970) -> center y=912 => margin_v=984 (Alignment=2)
    srt_to_exact_ass(srt_path, ass_9x16, 1080, 1920, font_size=38, margin_v=984, alignment=2)
    ass_esc = escape_ffmpeg_path(ass_9x16)

    cmd = [
        "ffmpeg", "-y",
        "-stream_loop", "-1", "-i", str(anchor_loop),
        "-stream_loop", "-1", "-i", str(earth_webm),
        "-stream_loop", "-1", "-i", str(charts_webm),
        "-stream_loop", "-1", "-i", str(verticals_webm),
        "-loop", "1", "-i", str(ticker_png),
        "-loop", "1", "-i", str(hud_png),
        "-i", str(master_wav),
        "-filter_complex",
        (
            f"color=c=#040812:s=1080x1920:r=30:d={dur:.2f}[base];"
            # Top visual screen (1032x740 at x=24, y=114): Earth -> NVDA Chart -> Sovereign Verticals
            "[1:v]fps=30,crop=750:395:35:452,scale=1032:740:force_original_aspect_ratio=increase,crop=1032:740[earth_v];"
            "[2:v]fps=30,crop=1145:610:270:96,scale=1032:740:force_original_aspect_ratio=decrease,pad=1032:740:(ow-iw)/2:(oh-ih)/2:color=#070c18[chart_v];"
            "[3:v]fps=30,crop=1400:750:20:85,scale=1032:740:force_original_aspect_ratio=decrease,pad=1032:740:(ow-iw)/2:(oh-ih)/2:color=#070c18[vert_v];"
            f"[base][earth_v]overlay=24:114:enable='lt(t,{t_charts:.2f})'[t1];"
            f"[t1][chart_v]overlay=24:114:enable='between(t,{t_charts:.2f},{t_vert:.2f})'[t2];"
            f"[t2][vert_v]overlay=24:114:enable='gte(t,{t_vert:.2f})'[t3];"
            # Bottom Anchor stage (1032x720 at x=24, y=970)
            "[0:v]fps=30,scale=1032:720:force_original_aspect_ratio=increase,crop=1032:720[anch_v];"
            "[t3][anch_v]overlay=24:970[t4];"
            # Vertical HUD frame
            "[t4][5:v]overlay=0:0[t5];"
            # Smoothly scrolling ticker at y=1712
            "[4:v]fps=30[tick];"
            f"[t5][tick]overlay=x='175-mod(t*140,{cycle_w})':y=1712[with_tick];"
            "color=c=#00d4aa:s=175x57[mask];"
            "[with_tick][mask]overlay=0:1711[masked];"
            f"[masked]drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='MARKETS':fontcolor=#040a12:fontsize=18:x=26:y=1731,"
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
        raise RuntimeError(f"9:16 FFmpeg failed:\n{res.stderr[-2500:]}")


def main():
    timeline = json.loads((AUDIO_DIR / "timeline.json").read_text(encoding="utf-8"))
    master_wav = AUDIO_DIR / "abigail_broadcast_master.wav"
    srt_path = AUDIO_DIR / "abigail_broadcast.srt"

    anchor_src = ROOT / "public" / "abigail_office.mp4"
    anchor_loop = WORK / "abigail_pingpong.mp4"
    print("[1/3] Building seamless ping-pong anchor loop...")
    build_pingpong_anchor(anchor_src, anchor_loop)

    out_16x9 = DESKTOP / "NUR_Bloomberg_Live_Terminal_Demo_EN_16x9.mp4"
    out_9x16 = DESKTOP / "NUR_Bloomberg_Live_Terminal_Demo_EN_9x16.mp4"

    print("[2/3] Rendering 16:9 YouTube Master (1920x1080 30fps)...")
    render_16x9_master(
        anchor_loop,
        CAPTURES / "nur_earth_3d.webm",
        CAPTURES / "nur_terminal_charts.webm",
        CAPTURES / "nur_terminal_verticals.webm",
        master_wav,
        srt_path,
        timeline,
        out_16x9,
    )
    print(f"  -> {out_16x9} ({out_16x9.stat().st_size / (1024*1024):.2f} MB)")

    print("[3/3] Rendering 9:16 TikTok/Shorts/Reels Master (1080x1920 30fps)...")
    render_9x16_vertical(
        anchor_loop,
        CAPTURES / "nur_earth_3d.webm",
        CAPTURES / "nur_terminal_charts.webm",
        CAPTURES / "nur_terminal_verticals.webm",
        master_wav,
        srt_path,
        timeline,
        out_9x16,
    )
    print(f"  -> {out_9x16} ({out_9x16.stat().st_size / (1024*1024):.2f} MB)")

    # Extract verification frames at 15s, 36s, and 58s for visual QA
    for label, mp4 in [("16x9", out_16x9), ("9x16", out_9x16)]:
        for sec in [15, 36, 58]:
            png = WORK / f"qa_{label}_{sec}s.png"
            subprocess.run(
                ["ffmpeg", "-y", "-ss", str(sec), "-i", str(mp4), "-vframes", "1", str(png)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
    print("ALL FLAGSHIP RENDERS & QA FRAMES COMPLETE!")


if __name__ == "__main__":
    main()

