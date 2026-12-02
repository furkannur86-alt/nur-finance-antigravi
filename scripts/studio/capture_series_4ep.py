#!/usr/bin/env python3
"""
NUR Finance Terminal 4-Episode Series — Zero-Blank 16s Warmup Live Video Recorder
Captures 6 additional live Terminal panels (reusing verified earth_de, charts_de, verticals_de):
  - ep1_dashboard_clean.mp4 (/terminal?view=dashboard)
  - ep2_sov6_clean.mp4      (/terminal?view=sovereign-v6)
  - ep2_yield_clean.mp4     (/terminal?view=yield-curve)
  - ep3_fcds_clean.mp4      (/terminal?view=fcds-command)
  - ep4_debate_clean.mp4    (/terminal?view=ai-debate)
  - ep4_social_clean.mp4    (/terminal?view=social-distribution)
Every clip warms up for 16+ full seconds BEFORE the live action window and is trimmed so 00:00.00 is 100% live!
"""

import shutil
import subprocess
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path(__file__).resolve().parent / "captures_series"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def capture_panel(url: str, name: str, live_actions, w: int = 1440, h: int = 900):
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
        t0 = time.monotonic()
        page.goto(url, wait_until="domcontentloaded", timeout=45000)

        # Minimum 16 full seconds warmup so zero loading spinners appear!
        page.wait_for_timeout(16200)
        trim_s = time.monotonic() - t0
        print(f"[{name}] Warmup done at {trim_s:.2f}s — capturing live interaction...")

        live_actions(page)

        vid = page.video
        ctx.close()
        browser.close()

        raw_webm = OUT_DIR / f"{name}_raw.webm"
        if raw_webm.exists():
            raw_webm.unlink()
        shutil.move(str(vid.path()), str(raw_webm))
        shutil.rmtree(tmp_dir, ignore_errors=True)

    clean_mp4 = OUT_DIR / f"{name}_clean.mp4"
    subprocess.run(
        [
            "ffmpeg", "-y", "-ss", f"{trim_s:.2f}", "-i", str(raw_webm),
            "-r", "25", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", "-an",
            str(clean_mp4),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    t0_png = OUT_DIR / f"{name}_t0.png"
    subprocess.run(
        ["ffmpeg", "-y", "-ss", "0.5", "-i", str(clean_mp4), "-vframes", "1", str(t0_png)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f"[CLEAN] {name}: {clean_mp4} ({clean_mp4.stat().st_size // 1024} KB)")


def scroll_gentle(page, steps=6):
    page.mouse.move(720, 420)
    page.wait_for_timeout(2200)
    for _ in range(steps):
        page.mouse.wheel(0, 140)
        page.wait_for_timeout(1400)
    for _ in range(steps):
        page.mouse.wheel(0, -140)
        page.wait_for_timeout(900)


def fcds_walk(page):
    # Click through all 5 NUR-FCDS Cyber Defense tabs smoothly
    page.wait_for_timeout(3200)
    for tab in ["EU DORA Radar", "AI Prompt Firewall", "BGP / RPKI Monitor", "Wallet Drainer Shield"]:
        btn = page.locator("button", has_text=tab).first
        if btn.count() > 0:
            try:
                btn.click(timeout=2000)
            except Exception:
                pass
        page.wait_for_timeout(3800)


def social_walk(page):
    page.wait_for_timeout(3500)
    for tab in ["28-Channel YouTube", "3-Wave Sync Scheduler", "Local Video Factory"]:
        btn = page.locator("button", has_text=tab).first
        if btn.count() > 0:
            try:
                btn.click(timeout=2000)
            except Exception:
                pass
        page.wait_for_timeout(4200)


def main():
    capture_panel("http://localhost:3000/terminal?view=dashboard", "ep1_dashboard", lambda p: scroll_gentle(p, 5))
    capture_panel("http://localhost:3000/terminal?view=sovereign-v6", "ep2_sov6", lambda p: scroll_gentle(p, 5))
    capture_panel("http://localhost:3000/terminal?view=yield-curve", "ep2_yield", lambda p: scroll_gentle(p, 4))
    capture_panel("http://localhost:3000/terminal?view=fcds-command", "ep3_fcds", fcds_walk)
    capture_panel("http://localhost:3000/terminal?view=ai-debate", "ep4_debate", lambda p: scroll_gentle(p, 5))
    capture_panel("http://localhost:3000/terminal?view=social-distribution", "ep4_social", social_walk)
    print("ALL 6 SERIES PANEL CAPTURES COMPLETE!")


if __name__ == "__main__":
    main()

