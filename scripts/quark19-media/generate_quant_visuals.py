#!/usr/bin/env python3
"""
NUR FINANCE — WEEKLY MATHEMATICA 13.2 QUANT VISUALS & VIDEO GENERATOR
Pulls 90-day public price series via Yahoo Chart v8 (zero secrets),
computes realized drift/volatility and cross-asset returns, invokes
Mathematica 13.2 (/mnt/soft/bin/wolfram -script mathematica_quant.wl)
to export institutional PNG charts, and optionally builds a Quant Short MP4.
"""

import argparse
import asyncio
import datetime
import json
import math
import os
import subprocess
import urllib.parse
import urllib.request

from daily_shorts import FFMPEG_BIN, MEDIA_ROOT, VOICE_PROFILES, render_mp4, synthesize_voice

WOLFRAM_BIN = "/mnt/soft/bin/wolfram"
ASSETS = [
    ("^GSPC", "S&P 500"),
    ("^GDAXI", "DAX 40"),
    ("BTC-USD", "BTC"),
    ("GLD", "Gold"),
    ("TLT", "US 20Y"),
]


def fetch_daily_closes(ticker: str) -> list[float]:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range=3mo&interval=1d"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NURQuantBot/1.0"})
    with urllib.request.urlopen(req, timeout=8) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    closes = payload["chart"]["result"][0]["indicators"]["quote"][0]["close"]
    return [round(float(c), 4) for c in closes if c is not None and float(c) > 0]


def log_returns(series: list[float]) -> list[float]:
    return [math.log(series[i] / series[i - 1]) for i in range(1, len(series)) if series[i - 1] > 0]


def prepare_quant_inputs() -> dict:
    labels = []
    returns = []
    spx_last = 5985.2
    spx_mu = 0.08
    spx_vol = 0.16

    for ticker, label in ASSETS:
        try:
            closes = fetch_daily_closes(ticker)
            if len(closes) >= 20:
                rets = log_returns(closes)
                labels.append(label)
                returns.append(rets)
                if ticker == "^GSPC":
                    spx_last = closes[-1]
                    mean_r = sum(rets) / len(rets)
                    var_r = sum((r - mean_r) ** 2 for r in rets) / max(1, len(rets) - 1)
                    spx_mu = round(mean_r * 252.0, 4)
                    spx_vol = round(math.sqrt(var_r * 252.0), 4)
        except Exception:
            pass

    if len(returns) < 2:
        # Offline/CI deterministic fallback sample
        labels = ["S&P 500", "DAX 40", "BTC", "Gold", "US 20Y"]
        base = [0.004, -0.002, 0.006, 0.001, -0.005, 0.003, 0.002, -0.001] * 4
        returns = [
            base,
            [x * 0.9 for x in base],
            [x * 2.1 for x in base],
            [-x * 0.3 for x in base],
            [-x * 0.6 for x in base],
        ]

    return {
        "date": datetime.date.today().isoformat(),
        "spxLast": spx_last,
        "spxDrift": spx_mu,
        "spxVol": spx_vol,
        "labels": labels,
        "returns": returns,
    }


def render_quant_vertical_card(chart_png: str, title: str, subtitle: str, out_card_png: str):
    from PIL import Image, ImageDraw, ImageFont
    from daily_shorts import resolve_font_paths

    img = Image.new("RGB", (1080, 1920), (6, 9, 17))
    draw = ImageDraw.Draw(img)
    font_file = next((p for p in resolve_font_paths() if os.path.exists(p)), None)
    f_title = ImageFont.truetype(font_file, 44) if font_file else ImageFont.load_default()
    f_sub = ImageFont.truetype(font_file, 28) if font_file else ImageFont.load_default()
    f_cta = ImageFont.truetype(font_file, 32) if font_file else ImageFont.load_default()

    draw.rounded_rectangle([60, 110, 1020, 270], radius=24, fill=(14, 21, 38), outline=(0, 200, 150), width=3)
    draw.text((96, 136), title, font=f_title, fill=(255, 255, 255))
    draw.text((96, 200), subtitle, font=f_sub, fill=(0, 212, 255))

    chart = Image.open(chart_png).convert("RGB")
    target_w = 980
    scale = target_w / chart.width
    target_h = int(chart.height * scale)
    chart = chart.resize((target_w, min(target_h, 1150)))
    y_pos = 340 + max(0, (1150 - chart.height) // 2)
    img.paste(chart, (50, y_pos))

    draw.rounded_rectangle([60, 1710, 1020, 1820], radius=20, fill=(0, 200, 150))
    draw.text((160, 1744), "nurfinance.com  •  Mathematica Quant", font=f_cta, fill=(5, 10, 18))
    img.save(out_card_png)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="en", choices=["en", "tr"])
    parser.add_argument("--make-video", action="store_true")
    args = parser.parse_args()

    today = datetime.date.today().isoformat()
    data_dir = os.path.join(MEDIA_ROOT, "data", today)
    out_dir = os.path.join(MEDIA_ROOT, "video", today)
    audio_dir = os.path.join(MEDIA_ROOT, "audio", today)
    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(audio_dir, exist_ok=True)

    inputs = prepare_quant_inputs()
    in_json = os.path.join(data_dir, "quant_inputs.json")
    with open(in_json, "w", encoding="utf-8") as f:
        json.dump(inputs, f, indent=2)

    out_mc = os.path.join(out_dir, "monte_carlo_spx.png")
    out_corr = os.path.join(out_dir, "correlation_heatmap.png")
    wl_script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mathematica_quant.wl")

    if os.path.exists(WOLFRAM_BIN):
        wl_env = os.environ.copy()
        wl_env["NUR_QUANT_INPUT"] = in_json
        wl_env["NUR_OUT_MC"] = out_mc
        wl_env["NUR_OUT_CORR"] = out_corr
        subprocess.run([WOLFRAM_BIN, "-script", wl_script], env=wl_env, check=True)

    result = {"status": "OK", "inputsJson": in_json, "monteCarloPng": out_mc, "correlationPng": out_corr}

    if args.make_video and os.path.exists(out_mc):
        quant_card = os.path.join(out_dir, f"quant_card_{args.lang}.png")
        quant_mp3 = os.path.join(audio_dir, f"quant_voice_{args.lang}.mp3")
        quant_srt = os.path.join(audio_dir, f"quant_subs_{args.lang}.srt")
        quant_mp4 = os.path.join(out_dir, f"nur_quant_mc_{args.lang}.mp4")

        vol_pct = round(inputs["spxVol"] * 100, 1)
        if args.lang == "tr":
            title = "NUR QUANT • MONTE CARLO"
            sub = f"S&P 500: {round(inputs['spxLast'], 1)} | Yıllık Volatilite: %{vol_pct}"
            script = (
                f"NUR Finans haftalık Mathematica quant raporuna hoş geldiniz. "
                f"Son 90 günlük gerçek piyasa getirilerine göre S&P 500 gerçekleşen volatilitesi yüzde {vol_pct}. "
                f"160 farklı Geometrik Brownian Hareketi senaryosu önümüzdeki 30 işlem günü için olasılık yelpazesini ortaya koyuyor. "
                f"Tüm kurumsal modelleri ücretsiz denemek için nurfinance.com adresini ziyaret edin."
            )
        else:
            title = "NUR QUANT • MONTE CARLO"
            sub = f"S&P 500 Spot: {round(inputs['spxLast'], 1)} | Realized Vol: {vol_pct}%"
            script = (
                f"Welcome to the NUR Finance Weekly Mathematica Quant Brief. "
                f"Based on ninety-day realized returns, S&P 500 annualized volatility sits near {vol_pct} percent. "
                f"Our one hundred sixty path Geometric Brownian Motion simulation maps the thirty-day upside and downside regime cone. "
                f"Explore institutional quant terminals free at nurfinance.com."
            )

        render_quant_vertical_card(out_mc, title, sub, quant_card)
        asyncio.run(synthesize_voice(script, VOICE_PROFILES[args.lang], quant_mp3, quant_srt))
        render_mp4(quant_card, quant_mp3, quant_srt, quant_mp4, aspect="shorts", burn_subtitles=True)
        result["quantVideo"] = quant_mp4
        result["sizeBytes"] = os.path.getsize(quant_mp4)

    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
