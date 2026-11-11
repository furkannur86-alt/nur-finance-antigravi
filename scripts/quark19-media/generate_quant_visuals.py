#!/usr/bin/env python3
"""
NUR FINANCE — WEEKLY & OVERNIGHT MATHEMATICA 13.2 OPEN QUANT SIGNALS GENERATOR
Pulls 90-day public price series + US Treasury curve via Yahoo Chart v8 (zero secrets),
computes realized drift/volatility and cross-asset returns, invokes
Mathematica 13.2 (/mnt/soft/bin/wolfram -script mathematica_quant.wl)
to export PNG charts + structured JSON (latest.json) for <50ms Web/CDN delivery,
optionally syncs to a local web directory or Cloudflare R2, and optionally builds a Quant Short MP4.
"""

import argparse
import asyncio
import datetime
import json
import math
import os
import shutil
import subprocess
import urllib.parse
import urllib.request

from daily_shorts import MEDIA_ROOT, VOICE_PROFILES, render_mp4, synthesize_voice

WOLFRAM_BIN = "/mnt/soft/bin/wolfram"
ASSETS = [
    ("^GSPC", "S&P 500"),
    ("^GDAXI", "DAX 40"),
    ("BTC-USD", "BTC"),
    ("GLD", "Gold"),
    ("TLT", "US 20Y"),
]

TREASURY_TENORS = [
    ("^IRX", 0.25, 4.35),
    ("^FVX", 5.0, 4.12),
    ("^TNX", 10.0, 4.28),
    ("^TYX", 30.0, 4.52),
]


def fetch_daily_closes(ticker: str) -> list[float]:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range=3mo&interval=1d"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NURQuantBot/1.0"})
    with urllib.request.urlopen(req, timeout=8) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    closes = payload["chart"]["result"][0]["indicators"]["quote"][0]["close"]
    return [round(float(c), 4) for c in closes if c is not None and float(c) > 0]


def fetch_latest_yield(ticker: str, fallback: float) -> float:
    try:
        url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range=2d&interval=1d"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NURQuantBot/1.0"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        val = float(payload["chart"]["result"][0]["meta"].get("regularMarketPrice") or 0)
        if 0.05 < val < 25.0:
            return round(val, 3)
    except Exception:
        pass
    return fallback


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
        labels = ["S&P 500", "DAX 40", "BTC", "Gold", "US 20Y"]
        base = [0.004, -0.002, 0.006, 0.001, -0.005, 0.003, 0.002, -0.001] * 4
        returns = [
            base,
            [x * 0.9 for x in base],
            [x * 2.1 for x in base],
            [-x * 0.3 for x in base],
            [-x * 0.6 for x in base],
        ]

    yield_points = [[tenor, fetch_latest_yield(ticker, fb)] for ticker, tenor, fb in TREASURY_TENORS]

    return {
        "date": datetime.date.today().isoformat(),
        "spxLast": spx_last,
        "spxDrift": spx_mu,
        "spxVol": spx_vol,
        "labels": labels,
        "returns": returns,
        "yieldPoints": yield_points,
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


def maybe_upload_r2(files: list[tuple[str, str, str]]) -> dict:
    endpoint = os.environ.get("CLOUDFLARE_R2_ENDPOINT", "").strip()
    bucket = os.environ.get("CLOUDFLARE_R2_BUCKET", "").strip()
    key_id = os.environ.get("CLOUDFLARE_R2_ACCESS_KEY_ID", "").strip()
    secret = os.environ.get("CLOUDFLARE_R2_SECRET_ACCESS_KEY", "").strip()
    if not (endpoint and bucket and key_id and secret):
        return {"uploaded": False, "reason": "R2 credentials not provided in RAM env"}

    try:
        import boto3
    except ImportError:
        return {"uploaded": False, "reason": "boto3 not installed in venv"}

    client = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=key_id,
        aws_secret_access_key=secret,
        region_name="auto",
    )
    uploaded = []
    for local_path, object_key, content_type in files:
        if os.path.exists(local_path):
            client.upload_file(local_path, bucket, object_key, ExtraArgs={"ContentType": content_type})
            uploaded.append(object_key)
    return {"uploaded": True, "bucket": bucket, "keys": uploaded}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="en", choices=["en", "tr"])
    parser.add_argument("--make-video", action="store_true")
    parser.add_argument("--export-web-dir", default=None)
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
    out_yc = os.path.join(out_dir, "yield_curve.png")
    out_signals = os.path.join(out_dir, "latest.json")
    wl_script = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mathematica_quant.wl")

    if os.path.exists(WOLFRAM_BIN):
        wl_env = os.environ.copy()
        wl_env["NUR_QUANT_INPUT"] = in_json
        wl_env["NUR_OUT_MC"] = out_mc
        wl_env["NUR_OUT_CORR"] = out_corr
        wl_env["NUR_OUT_YC"] = out_yc
        wl_env["NUR_OUT_JSON"] = out_signals
        subprocess.run([WOLFRAM_BIN, "-script", wl_script], env=wl_env, check=True)

    if args.export_web_dir:
        os.makedirs(args.export_web_dir, exist_ok=True)
        for src in (out_mc, out_corr, out_yc, out_signals):
            if os.path.exists(src):
                shutil.copy2(src, os.path.join(args.export_web_dir, os.path.basename(src)))

    r2_status = maybe_upload_r2([
        (out_signals, "quant/latest.json", "application/json"),
        (out_mc, "quant/monte_carlo_spx.png", "image/png"),
        (out_corr, "quant/correlation_heatmap.png", "image/png"),
        (out_yc, "quant/yield_curve.png", "image/png"),
    ])

    result = {
        "status": "OK",
        "inputsJson": in_json,
        "signalsJson": out_signals,
        "monteCarloPng": out_mc,
        "correlationPng": out_corr,
        "yieldCurvePng": out_yc,
        "r2Sync": r2_status,
    }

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
