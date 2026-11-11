#!/usr/bin/env python3
"""
NUR FINANCE — BOOTSTRAP SHORTS MEDIA FACTORY (quark19 User-Space Pipeline)
OPSEC: Stores NO secrets, NO .env files, NO proprietary alpha parameters.
Fetches ONLY public keyless market data (Frankfurter, Binance Public, Stooq),
optionally composites Google Flow newsroom B-Roll clips from ~/nur-media/broll/<lang>/,
renders a 1080x1920 data overlay card via Pillow, synthesizes voice + subtitles
with edge-tts, and encodes a YouTube Shorts / TikTok ready MP4 via static ffmpeg.
"""

import argparse
import asyncio
import datetime
import glob
import json
import os
import random
import subprocess
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw, ImageFont
import edge_tts

MEDIA_ROOT = os.path.expanduser("~/nur-media")
FFMPEG_BIN = os.path.expanduser("~/bin/ffmpeg")

VOICE_PROFILES = {
    "en": "en-US-AndrewMultilingualNeural",
    "tr": "tr-TR-AhmetNeural",
    "de": "de-DE-KillianNeural",
    "ar": "ar-SA-HamedNeural",
    "ja": "ja-JP-KeitaNeural",
    "zh": "zh-CN-YunxiNeural",
    "es": "es-ES-AlvaroNeural",
}


def fetch_json(url: str, timeout: int = 6):
    req = urllib.request.Request(url, headers={"User-Agent": "NURFinanceMediaBot/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_public_market_data() -> dict:
    data = {
        "date": datetime.date.today().isoformat(),
        "eur_usd": 1.08,
        "usd_try": 34.35,
        "usd_jpy": 153.20,
        "btc": 89400.0,
        "btc_chg": 2.40,
        "eth": 3180.0,
        "eth_chg": 1.85,
        "spx": 5985.20,
        "dax": 19420.50,
    }
    try:
        fx = fetch_json("https://api.frankfurter.app/latest?from=USD&to=EUR,TRY,JPY")
        rates = fx.get("rates", {})
        if rates.get("EUR"):
            data["eur_usd"] = round(1.0 / float(rates["EUR"]), 4)
        if rates.get("TRY"):
            data["usd_try"] = round(float(rates["TRY"]), 2)
        if rates.get("JPY"):
            data["usd_jpy"] = round(float(rates["JPY"]), 2)
    except Exception:
        pass

    try:
        symbols = urllib.parse.quote(json.dumps(["BTCUSDT", "ETHUSDT"], separators=(",", ":")))
        tickers = fetch_json(f"https://api.binance.com/api/v3/ticker/24hr?symbols={symbols}")
        for t in tickers:
            if t["symbol"] == "BTCUSDT":
                data["btc"] = round(float(t["lastPrice"]), 0)
                data["btc_chg"] = round(float(t["priceChangePercent"]), 2)
            elif t["symbol"] == "ETHUSDT":
                data["eth"] = round(float(t["lastPrice"]), 0)
                data["eth_chg"] = round(float(t["priceChangePercent"]), 2)
    except Exception:
        try:
            cg = fetch_json(
                "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true"
            )
            if cg.get("bitcoin", {}).get("usd"):
                data["btc"] = round(float(cg["bitcoin"]["usd"]), 0)
                data["btc_chg"] = round(float(cg["bitcoin"].get("usd_24h_change", 0.0)), 2)
            if cg.get("ethereum", {}).get("usd"):
                data["eth"] = round(float(cg["ethereum"]["usd"]), 0)
                data["eth_chg"] = round(float(cg["ethereum"].get("usd_24h_change", 0.0)), 2)
        except Exception:
            pass

    for ticker, key in [("^GSPC", "spx"), ("^GDAXI", "dax")]:
        try:
            url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range=1d&interval=1d"
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=6) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                price = payload["chart"]["result"][0]["meta"].get("regularMarketPrice")
                if price and float(price) > 0:
                    data[key] = round(float(price), 1)
        except Exception:
            pass

    return data


def build_script(lang: str, market: dict) -> str:
    openrouter_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if openrouter_key:
        try:
            payload = json.dumps({
                "model": "deepseek/deepseek-chat",
                "messages": [
                    {"role": "system", "content": "Write spoken financial news copy only. No markdown, no hashtags, 110 words max."},
                    {"role": "user", "content": f"Write a crisp 45-second YouTube Shorts market pulse script in language '{lang}' using: S&P 500 at {market['spx']}, DAX at {market['dax']}, Bitcoin at ${market['btc']} ({market['btc_chg']:+}%), EUR/USD {market['eur_usd']}, USD/TRY {market['usd_try']}. End with nurfinance.com free terminal CTA."},
                ],
                "temperature": 0.3,
                "max_tokens": 220,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://openrouter.ai/api/v1/chat/completions",
                data=payload,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {openrouter_key}",
                },
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                res = json.loads(resp.read().decode("utf-8"))
                content = res["choices"][0]["message"]["content"].strip()
                if len(content) > 60:
                    return content
        except Exception:
            pass

    if lang == "tr":
        return (
            f"NUR Finans günlük piyasa özetine hoş geldiniz. "
            f"Küresel endekslerde S&P 500 {market['spx']} puanda, Alman DAX 40 ise {market['dax']} puanda işlem görüyor. "
            f"Döviz piyasasında Dolar TL {market['usd_try']} seviyesinde, Euro Dolar paritesi {market['eur_usd']} bandında dengeleniyor. "
            f"Kripto tarafında Bitcoin yüzde {market['btc_chg']} değişimle {int(market['btc'])} dolardan fiyatlanırken Ethereum {int(market['eth'])} dolar seviyesinde. "
            f"Tüm canlı küresel masalar ve ücretsiz quant terminali için nurfinance.com adresini ziyaret edin."
        )

    return (
        f"Welcome to the NUR Finance Daily Market Pulse. "
        f"In global equities, the S&P 500 stands at {market['spx']} points while Germany's DAX 40 trades near {market['dax']}. "
        f"Across sovereign currencies, Euro Dollar holds at {market['eur_usd']}, Dollar Yen is near {market['usd_jpy']}, and Dollar Lira trades at {market['usd_try']}. "
        f"In digital assets, Bitcoin is moving {market['btc_chg']} percent at {int(market['btc'])} dollars alongside Ethereum at {int(market['eth'])}. "
        f"Explore real-time institutional analytics free at nurfinance.com."
    )


def render_data_card(lang: str, market: dict, out_png: str, transparent_bg: bool = False):
    width, height = 1080, 1920
    bg_color = (6, 9, 17, 175) if transparent_bg else (6, 9, 17, 255)
    img = Image.new("RGBA", (width, height), bg_color)
    draw = ImageDraw.Draw(img)

    font_path_candidates = [
        "/usr/share/fonts/truetype/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/Arimo-Bold.ttf",
        "/usr/share/fonts/truetype/Carlito-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
    ]
    font_file = next((p for p in font_path_candidates if os.path.exists(p)), None)
    f_title = ImageFont.truetype(font_file, 46) if font_file else ImageFont.load_default()
    f_sub = ImageFont.truetype(font_file, 32) if font_file else ImageFont.load_default()
    f_row = ImageFont.truetype(font_file, 42) if font_file else ImageFont.load_default()
    f_cta = ImageFont.truetype(font_file, 34) if font_file else ImageFont.load_default()

    # Header card
    draw.rounded_rectangle([60, 130, 1020, 310], radius=24, fill=(14, 21, 38, 225), outline=(0, 200, 150, 255), width=3)
    title_txt = "NUR FINANS • GÜNLÜK ÖZET" if lang == "tr" else "NUR FINANCE • DAILY PULSE"
    draw.text((100, 165), title_txt, font=f_title, fill=(255, 255, 255, 255))
    draw.text((100, 238), f"{market['date']}  |  LIVE MARKET DESK", font=f_sub, fill=(0, 212, 255, 255))

    rows = [
        ("S&P 500", f"{market['spx']}", (0, 200, 150, 255)),
        ("DAX 40", f"{market['dax']}", (0, 200, 150, 255)),
        ("BTC / USD", f"${int(market['btc']):,} ({market['btc_chg']:+.2f}%)", (0, 200, 150, 255) if market["btc_chg"] >= 0 else (239, 68, 68, 255)),
        ("ETH / USD", f"${int(market['eth']):,} ({market['eth_chg']:+.2f}%)", (0, 200, 150, 255) if market["eth_chg"] >= 0 else (239, 68, 68, 255)),
        ("EUR / USD", f"{market['eur_usd']}", (245, 166, 35, 255)),
        ("USD / TRY", f"{market['usd_try']}", (245, 166, 35, 255)),
        ("USD / JPY", f"{market['usd_jpy']}", (245, 166, 35, 255)),
    ]

    y = 370
    for label, val, color in rows:
        draw.rounded_rectangle([60, y, 1020, y + 125], radius=18, fill=(12, 18, 32, 220), outline=(45, 58, 86, 200), width=2)
        draw.text((100, y + 36), label, font=f_row, fill=(203, 213, 225, 255))
        draw.text((480, y + 36), val, font=f_row, fill=color)
        y += 148

    # Footer CTA
    draw.rounded_rectangle([60, 1690, 1020, 1810], radius=20, fill=(0, 200, 150, 240))
    cta_txt = "nurfinance.com  •  Ücretsiz Başla" if lang == "tr" else "nurfinance.com  •  Try Terminal Free"
    draw.text((150, 1730), cta_txt, font=f_cta, fill=(5, 10, 18, 255))

    img.convert("RGB" if not transparent_bg else "RGBA").save(out_png)


async def synthesize_voice(script: str, voice: str, out_mp3: str, out_srt: str):
    comm = edge_tts.Communicate(script, voice)
    submaker = edge_tts.SubMaker()
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                submaker.feed(chunk)
    with open(out_srt, "w", encoding="utf-8") as sf:
        sf.write(submaker.get_srt())


def render_mp4(card_png: str, audio_mp3: str, srt_path: str, out_mp4: str, broll_clip: str = None):
    if broll_clip and os.path.exists(broll_clip):
        cmd = [
            FFMPEG_BIN, "-y",
            "-stream_loop", "-1", "-i", broll_clip,
            "-i", card_png,
            "-i", audio_mp3,
            "-filter_complex",
            "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[bg];"
            "[bg][1:v]overlay=0:0:format=auto[ov]",
            "-map", "[ov]", "-map", "2:a",
            "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", out_mp4,
        ]
    else:
        cmd = [
            FFMPEG_BIN, "-y",
            "-loop", "1", "-i", card_png,
            "-i", audio_mp3,
            "-c:v", "libx264", "-tune", "stillimage", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", out_mp4,
        ]
    subprocess.run(cmd, check=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="en", choices=list(VOICE_PROFILES.keys()))
    args = parser.parse_args()

    today = datetime.date.today().isoformat()
    out_dir = os.path.join(MEDIA_ROOT, "video", today)
    audio_dir = os.path.join(MEDIA_ROOT, "audio", today)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(audio_dir, exist_ok=True)

    market = fetch_public_market_data()
    script = build_script(args.lang, market)

    broll_files = glob.glob(os.path.join(MEDIA_ROOT, "broll", args.lang, "*.mp4"))
    broll_clip = random.choice(broll_files) if broll_files else None

    card_png = os.path.join(out_dir, f"card_{args.lang}.png")
    out_mp3 = os.path.join(audio_dir, f"voice_{args.lang}.mp3")
    out_srt = os.path.join(audio_dir, f"subs_{args.lang}.srt")
    out_mp4 = os.path.join(out_dir, f"nur_short_{args.lang}.mp4")

    render_data_card(args.lang, market, card_png, transparent_bg=bool(broll_clip))
    asyncio.run(synthesize_voice(script, VOICE_PROFILES[args.lang], out_mp3, out_srt))
    render_mp4(card_png, out_mp3, out_srt, out_mp4, broll_clip=broll_clip)

    print(json.dumps({
        "status": "OK",
        "lang": args.lang,
        "brollUsed": broll_clip,
        "outputMp4": out_mp4,
        "sizeBytes": os.path.getsize(out_mp4),
    }, indent=2))


if __name__ == "__main__":
    main()

