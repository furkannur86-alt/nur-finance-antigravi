#!/usr/bin/env python3
"""
NUR Finance Broadcast Studio — Live Playwright Video Recorder
Captures real moving 3D NUR Earth Globe + live NUR Finance Terminal Candlestick Charts
+ Sovereign Verticals directly from http://localhost:3000 with GPU WebGL enabled.
"""

import os
import shutil
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

OUT_DIR = Path(__file__).resolve().parent / "captures"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def record_scene(
    url: str,
    name: str,
    viewport_w: int,
    viewport_h: int,
    wait_ms: int = 4500,
    record_sec: float = 14.0,
    actions=None,
) -> tuple[Path, Path]:
    tmp_vid_dir = OUT_DIR / f"_tmp_{name}"
    if tmp_vid_dir.exists():
        shutil.rmtree(tmp_vid_dir, ignore_errors=True)
    tmp_vid_dir.mkdir(parents=True, exist_ok=True)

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
        context = browser.new_context(
            viewport={"width": viewport_w, "height": viewport_h},
            device_scale_factor=1,
            record_video_dir=str(tmp_vid_dir),
            record_video_size={"width": viewport_w, "height": viewport_h},
            color_scheme="dark",
        )
        page = context.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=45000)
        page.wait_for_timeout(wait_ms)

        if actions:
            actions(page)
        else:
            page.wait_for_timeout(int(record_sec * 1000))

        # Capture visual verification frame near the end of scene
        preview_png = OUT_DIR / f"{name}_preview.png"
        page.screenshot(path=str(preview_png))

        video_obj = page.video
        context.close()
        browser.close()

        recorded_path = Path(video_obj.path())
        final_webm = OUT_DIR / f"{name}.webm"
        if final_webm.exists():
            final_webm.unlink()
        shutil.move(str(recorded_path), str(final_webm))
        shutil.rmtree(tmp_vid_dir, ignore_errors=True)
        print(f"[CAPTURED] {name}: {final_webm} ({final_webm.stat().st_size // 1024} KB)")
        return final_webm, preview_png


def globe_actions(page):
    # Wait extra for Three.js/Globe WebGL textures to finish streaming
    page.wait_for_timeout(5000)
    # Smoothly orbit the 3D Earth across Europe -> Middle East -> US
    cx, cy = 640, 440
    page.mouse.move(cx, cy)
    page.mouse.down()
    for step in range(45):
        page.mouse.move(cx - step * 4, cy + int((step - 22) * 0.6))
        page.wait_for_timeout(120)
    page.mouse.up()
    page.wait_for_timeout(3500)


def charts_actions(page):
    # Hide sidebar if possible or hover across live candlestick chart so crosshair moves
    page.wait_for_timeout(3000)
    # Move smoothly across the candlestick area to show live interactive HUD crosshair
    for x in range(420, 1180, 22):
        page.mouse.move(x, 420)
        page.wait_for_timeout(160)
    # Click 1D / 1H or timeframe button if present
    page.wait_for_timeout(2500)


def verticals_actions(page):
    page.wait_for_timeout(2500)
    for tab_text in ["Real Estate & 8-K", "Subsurface & OSINT", "Satellite"]:
        btn = page.locator("button", has_text=tab_text).first
        if btn.count() > 0:
            try:
                btn.click(timeout=2000)
            except Exception:
                pass
        page.wait_for_timeout(3200)


def main():
    t0 = time.time()
    # 1. 3D NUR Earth Globe (1280x960 so cropping to 640x600 or 1080x960 is super crisp)
    record_scene(
        "http://localhost:3000/earth",
        "nur_earth_3d",
        viewport_w=1280,
        viewport_h=900,
        wait_ms=4500,
        actions=globe_actions,
    )
    # 2. Live NUR Finance Candlestick Charts
    record_scene(
        "http://localhost:3000/terminal?view=charts",
        "nur_terminal_charts",
        viewport_w=1440,
        viewport_h=900,
        wait_ms=4500,
        actions=charts_actions,
    )
    # 3. Live Sovereign Institutional Verticals
    record_scene(
        "http://localhost:3000/terminal?view=sovereign-verticals",
        "nur_terminal_verticals",
        viewport_w=1440,
        viewport_h=900,
        wait_ms=3500,
        actions=verticals_actions,
    )
    print(f"All live studio captures complete in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()

