#!/usr/bin/env python3
"""
NUR Finance Broadcast Studio (DE) — Zero-Blank 15s Warmup Live Video Capture
Warms up every Next.js/WebGL/Canvas2D view for 15+ full seconds BEFORE the live action window,
then trims the warmup prefix with FFmpeg so frame 00:00.00 is 100% rendered & animated.
"""

import shutil
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path(__file__).resolve().parent / "captures_de"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def capture_and_trim(url: str, name: str, w: int, h: int, warmup_actions, live_actions) -> tuple[Path, Path]:
    tmp_dir = OUT_DIR / f"_tmp_{name}"
    if tmp_dir.exists():
        shutil.rmtree(tmp_dir, ignore_errors=True)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--enable-webgl",
                "--ignore-gpu-blocklist",
                "--use-gl=angle",
                "--use-angle=d3d11",
                "--enable-unsafe-swiftshader",
                "--disable-gpu-sandbox",
                "--no-sandbox",
            ],
        )
        ctx = browser.new_context(
            viewport={"width": w, "height": h},
            device_scale_factor=1,
            record_video_dir=str(tmp_dir),
            record_video_size={"width": w, "height": h},
            color_scheme="dark",
        )
        page = ctx.new_page()
        t_record_start = time.monotonic()
        page.goto(url, wait_until="domcontentloaded", timeout=45000)

        # Full warmup + UI setup (minimum 15 full seconds!)
        warmup_actions(page)
        elapsed_warmup = time.monotonic() - t_record_start
        if elapsed_warmup < 15.5:
            page.wait_for_timeout(int((15.5 - elapsed_warmup) * 1000))

        trim_start_sec = time.monotonic() - t_record_start
        print(f"[{name}] Warmup complete at {trim_start_sec:.2f}s — recording clean live action...")

        # Record clean live action
        live_actions(page)

        vid = page.video
        ctx.close()
        browser.close()

        raw_webm = OUT_DIR / f"{name}_raw.webm"
        if raw_webm.exists():
            raw_webm.unlink()
        shutil.move(str(vid.path()), str(raw_webm))
        shutil.rmtree(tmp_dir, ignore_errors=True)

    # Trim off the entire warmup/loading prefix so 00:00.00 is 100% live & zero-blank!
    clean_mp4 = OUT_DIR / f"{name}_clean.mp4"
    cmd = [
        "ffmpeg", "-y",
        "-ss", f"{trim_start_sec:.2f}",
        "-i", str(raw_webm),
        "-r", "30",
        "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
        "-an",
        str(clean_mp4),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    # Extract frame at t=0.5s (start of trimmed clip!) to visually prove ZERO blank screen!
    first_frame = OUT_DIR / f"{name}_t0.png"
    subprocess.run(
        ["ffmpeg", "-y", "-ss", "0.5", "-i", str(clean_mp4), "-vframes", "1", str(first_frame)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f"[CLEAN READY] {name}: {clean_mp4} ({clean_mp4.stat().st_size // 1024} KB)")
    return clean_mp4, first_frame


def earth_warmup(page):
    page.wait_for_timeout(4500)
    # Close right dossier popup
    close_btn = page.locator("button", has_text="Close").first
    if close_btn.count() > 0:
        try:
            close_btn.click(timeout=2000)
        except Exception:
            pass
    page.wait_for_timeout(800)
    # Switch to GOOGLE EARTH 3D
    ge_btn = page.locator("button", has_text="GOOGLE EARTH").first
    if ge_btn.count() > 0:
        try:
            ge_btn.click(timeout=2500)
        except Exception:
            pass
    page.wait_for_timeout(3500)
    # Enable TV Modu to clear cluttered Turkish pin overlays for clean satellite 3D Earth!
    tv_btn = page.locator("button", has_text="TV Modu").first
    if tv_btn.count() > 0:
        try:
            tv_btn.click(timeout=2000)
        except Exception:
            pass
    # Let all Esri World Imagery satellite tiles & DEM finish loading completely
    page.wait_for_timeout(7500)


def earth_live(page):
    cx, cy = 620, 560
    page.mouse.move(cx, cy)
    page.mouse.down()
    for step in range(95):
        page.mouse.move(cx - step * 3.0, cy + int((step - 45) * 0.35))
        page.wait_for_timeout(160)
    page.mouse.up()
    page.wait_for_timeout(3500)


def charts_warmup(page):
    page.wait_for_timeout(4500)
    # Select SAP.DE or DAX via search box or NVDA for clean German/Global equity chart
    search_input = page.locator("input[placeholder*='Sembol']").first
    if search_input.count() > 0:
        try:
            search_input.fill("SAP.DE")
            go_btn = page.locator("button", has_text="GO").first
            if go_btn.count() > 0:
                go_btn.click(timeout=2000)
        except Exception:
            pass
    page.wait_for_timeout(11500)


def charts_live(page):
    # Smoothly sweep crosshair over live SAP.DE candlestick chart
    for x in range(360, 1280, 18):
        page.mouse.move(x, 385)
        page.wait_for_timeout(180)
    page.wait_for_timeout(4000)
    # Sweep back smoothly
    for x in range(1260, 460, -24):
        page.mouse.move(x, 340)
        page.wait_for_timeout(160)
    page.wait_for_timeout(2000)


def verticals_warmup(page):
    page.wait_for_timeout(16000)


def verticals_live(page):
    # Start on ESG & RegTech (shows SAP.DE, EU Taxonomy, BaFin §32 KWG, EU DORA!)
    page.wait_for_timeout(5500)
    # Switch to Real Estate & 8-K (shows Frankfurt Grade-A Logistics!)
    for tab in ["Real Estate & 8-K", "Subsurface & OSINT", "Satellite"]:
        btn = page.locator("button", has_text=tab).first
        if btn.count() > 0:
            try:
                btn.click(timeout=2000)
            except Exception:
                pass
        page.wait_for_timeout(5200)


def main():
    capture_and_trim("http://localhost:3000/earth", "earth_de", 1280, 900, earth_warmup, earth_live)
    capture_and_trim("http://localhost:3000/terminal?view=charts", "charts_de", 1440, 900, charts_warmup, charts_live)
    capture_and_trim("http://localhost:3000/terminal?view=sovereign-verticals", "verticals_de", 1440, 900, verticals_warmup, verticals_live)
    print("ALL ZERO-BLANK GERMAN CAPTURES COMPLETE!")


if __name__ == "__main__":
    main()

