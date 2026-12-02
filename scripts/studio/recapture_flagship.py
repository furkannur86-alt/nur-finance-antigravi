#!/usr/bin/env python3
"""
Recapture 2 flagship scenes in ultra-clean English Bloomberg broadcast mode:
1. NUR Earth 3D in photorealistic Satellite mode (no dossier overlay blocking globe)
2. NUR Terminal live NVDA Candlestick Charts (hovering candles & RSI)
"""
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path(__file__).resolve().parent / "captures"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def record_scene(url, name, w, h, actions):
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
        page.goto(url, wait_until="domcontentloaded", timeout=45000)
        actions(page)

        preview_png = OUT_DIR / f"{name}_preview.png"
        page.screenshot(path=str(preview_png))

        vid = page.video
        ctx.close()
        browser.close()

        final_webm = OUT_DIR / f"{name}.webm"
        if final_webm.exists():
            final_webm.unlink()
        shutil.move(str(vid.path()), str(final_webm))
        shutil.rmtree(tmp_dir, ignore_errors=True)
        print(f"[RECAPTURED] {name}: {final_webm} ({final_webm.stat().st_size // 1024} KB)")


def satellite_globe_actions(page):
    page.wait_for_timeout(4500)
    # Close the right dossier modal if visible
    close_btn = page.locator("button", has_text="Close").first
    if close_btn.count() > 0:
        try:
            close_btn.click(timeout=2000)
        except Exception:
            pass
    page.wait_for_timeout(800)
    # Switch to GOOGLE EARTH 3D photorealistic satellite globe if available
    ge_btn = page.locator("button", has_text="GOOGLE EARTH").first
    if ge_btn.count() > 0:
        try:
            ge_btn.click(timeout=2000)
        except Exception:
            pass
    page.wait_for_timeout(3500)
    # Smooth orbital pan over Europe -> Middle East -> Atlantic -> US
    cx, cy = 640, 560
    page.mouse.move(cx, cy)
    page.mouse.down()
    for step in range(60):
        page.mouse.move(cx - step * 3.5, cy + int((step - 30) * 0.4))
        page.wait_for_timeout(110)
    page.mouse.up()
    page.wait_for_timeout(3000)


def nvda_charts_actions(page):
    page.wait_for_timeout(3500)
    # Click NVDA in the left watchlist
    nvda_btn = page.locator("text=NVDA").first
    if nvda_btn.count() > 0:
        try:
            nvda_btn.click(timeout=2500)
        except Exception:
            pass
    page.wait_for_timeout(2500)
    # Smoothly sweep crosshair across live NVDA candles
    for x in range(360, 1280, 20):
        page.mouse.move(x, 380)
        page.wait_for_timeout(140)
    page.wait_for_timeout(2000)


if __name__ == "__main__":
    record_scene("http://localhost:3000/earth", "nur_earth_3d", 1280, 900, satellite_globe_actions)
    record_scene("http://localhost:3000/terminal?view=charts", "nur_terminal_charts", 1440, 900, nvda_charts_actions)

