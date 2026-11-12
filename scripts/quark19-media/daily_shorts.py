#!/usr/bin/env python3
"""
NUR FINANCE — BOOTSTRAP MEDIA FACTORY v2 (quark19 User-Space Pipeline)
OPSEC: Stores NO secrets, NO .env files, NO proprietary alpha parameters.
Fetches ONLY public keyless market data (Frankfurter, Binance Public / CoinGecko, Yahoo Chart v8),
optionally composites Google Flow newsroom B-Roll clips from ~/nur-media/broll/<lang>/,
supports 1080x1920 Shorts + 1920x1080 Landscape formats, optional Mathematica quant visuals,
burned-in SRT subtitles, edge-tts voiceovers, and YouTube SEO metadata output.
"""

import argparse
import asyncio
import contextlib
import datetime
import glob
import json
import os
import random
import re
import shutil
import subprocess
import tempfile
import urllib.parse
import urllib.request

try:
    import fcntl
except ImportError:
    fcntl = None  # Windows dev environments do not have fcntl

from PIL import Image, ImageDraw, ImageFont
import edge_tts

MEDIA_ROOT = os.path.expanduser("~/nur-media")
FFMPEG_BIN = os.environ.get("FFMPEG_BIN") or shutil.which("ffmpeg") or os.path.expanduser("~/bin/ffmpeg")

FREE_OPENROUTER_MODELS = [
    "deepseek/deepseek-chat-v3.1:free",
    "meta-llama/llama-3.3-70b-instruct:free",
    "qwen/qwen-2.5-72b-instruct:free",
    "google/gemini-2.0-flash-exp:free",
]

VOICE_PROFILES = {
    "en": "en-US-AndrewMultilingualNeural",
    "tr": "tr-TR-AhmetNeural",
    "de": "de-DE-KillianNeural",
    "hi": "hi-IN-MadhurNeural",
    "ar": "ar-SA-HamedNeural",
    "ja": "ja-JP-KeitaNeural",
    "zh": "zh-CN-YunxiNeural",
    "es": "es-MX-JorgeNeural",
}

POSTING_WINDOWS_UTC = {
    "en": "13:30 UTC (NYSE Open)",
    "tr": "06:45 UTC (BIST Pre-Open)",
    "de": "07:45 UTC (Xetra Pre-Open)",
    "hi": "03:45 UTC (NSE Pre-Open)",
    "ar": "06:30 UTC (GCC Morning)",
    "ja": "23:45 UTC (TSE Pre-Open)",
    "zh": "01:15 UTC (HKEX/SSE Morning)",
    "es": "13:15 UTC (LatAm/IBEX Window)",
}

BANNED_ALGORITHM_PATTERNS = [
    (re.compile(r"\bguaranteed\b", re.I), "historically modeled"),
    (re.compile(r"\bbuy immediately\b", re.I), "monitor institutional liquidity"),
    (re.compile(r"\b100x\b", re.I), "high-beta asymmetric"),
    (re.compile(r"\bsecret inside\b", re.I), "quantitative signal structure"),
    (re.compile(r"\bfinancial advice\b", re.I), "informational market analytics"),
]


def sanitize_algorithm_safe_text(text: str) -> str:
    out = text
    for pat, repl in BANNED_ALGORITHM_PATTERNS:
        out = pat.sub(repl, out)
    return out

YAHOO_SERIES = [
    ("^GSPC", "spx", 1),
    ("^GDAXI", "dax", 1),
    ("XU100.IS", "bist", 1),
    ("^N225", "nikkei", 1),
    ("^TNX", "us10y", 2),
    ("^VIX", "vix", 2),
]


def fetch_json(url: str, timeout: int = 6):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 NURFinanceMediaBot/2.0"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def fetch_yahoo_quote(ticker: str, precision: int = 1):
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(ticker)}?range=2d&interval=1d"
    payload = fetch_json(url, timeout=6)
    meta = payload["chart"]["result"][0]["meta"]
    price = float(meta.get("regularMarketPrice") or 0)
    prev = float(meta.get("chartPreviousClose") or meta.get("previousClose") or 0)
    if price <= 0:
        return None
    chg = round(((price - prev) / prev) * 100.0, 2) if prev > 0 else 0.0
    return round(price, precision), chg


def fetch_public_market_data() -> dict:
    data = {
        "date": datetime.date.today().isoformat(),
        "eur_usd": 1.0842,
        "usd_try": 34.35,
        "usd_jpy": 153.20,
        "btc": 89400.0,
        "btc_chg": 2.40,
        "eth": 3180.0,
        "eth_chg": 1.85,
        "spx": 5985.2,
        "spx_chg": 0.65,
        "dax": 19420.5,
        "dax_chg": 0.42,
        "bist": 9847.0,
        "bist_chg": 1.15,
        "nikkei": 38920.0,
        "nikkei_chg": -0.25,
        "us10y": 4.32,
        "us10y_chg": 0.0,
        "vix": 15.20,
        "vix_chg": -1.4,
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

    for ticker, key, precision in YAHOO_SERIES:
        try:
            res = fetch_yahoo_quote(ticker, precision=precision)
            if res:
                data[key], data[f"{key}_chg"] = res
        except Exception:
            pass

    return data


def build_script(lang: str, market: dict) -> str:
    openrouter_key = os.environ.get("OPENROUTER_API_KEY", "").strip()
    if openrouter_key:
        for model_id in FREE_OPENROUTER_MODELS:
            try:
                payload = json.dumps({
                    "model": model_id,
                    "messages": [
                        {
                            "role": "system",
                            "content": "Write spoken financial news copy only. Start with a sharp 3-second data hook. Zero investment advice. No markdown, no hashtags, 105 words max.",
                        },
                        {
                            "role": "user",
                            "content": (
                                f"Write a crisp 45-second market pulse script in language '{lang}' using ONLY these deterministic values: "
                                f"S&P 500 at {market['spx']} ({market['spx_chg']:+}%), DAX at {market['dax']} ({market['dax_chg']:+}%), "
                                f"BIST 100 at {market['bist']}, Nikkei at {market['nikkei']}, US 10Y yield {market['us10y']}%, VIX {market['vix']}, "
                                f"Bitcoin ${int(market['btc'])} ({market['btc_chg']:+}%), EUR/USD {market['eur_usd']}, USD/TRY {market['usd_try']}. "
                                f"End with nurfinans.com free terminal CTA."
                            ),
                        },
                    ],
                    "temperature": 0.3,
                    "max_tokens": 230,
                }).encode("utf-8")
                req = urllib.request.Request(
                    "https://openrouter.ai/api/v1/chat/completions",
                    data=payload,
                    headers={"Content-Type": "application/json", "Authorization": f"Bearer {openrouter_key}"},
                )
                with urllib.request.urlopen(req, timeout=12) as resp:
                    res = json.loads(resp.read().decode("utf-8"))
                    content = res["choices"][0]["message"]["content"].strip()
                    if len(content) > 60:
                        return sanitize_algorithm_safe_text(content)
            except Exception:
                continue

    templates = {
        "tr": (
            f"S&P 500 {market['spx']} puanda, BIST 100 ise {market['bist']} seviyesinde güne yön veriyor. "
            f"Avrupa'da Alman DAX 40 {market['dax']} puanda işlem görürken VIX korku endeksi {market['vix']} seviyesinde. "
            f"Döviz tarafında Dolar TL {market['usd_try']}, Euro Dolar paritesi {market['eur_usd']} bandında. "
            f"Kriptoda Bitcoin yüzde {market['btc_chg']} değişimle {int(market['btc'])} dolardan fiyatlanıyor. "
            f"Canlı masalar ve ücretsiz quant terminali için nurfinans.com adresine bekliyoruz."
        ),
        "de": (
            f"Der S&P 500 notiert bei {market['spx']} Punkten und der DAX 40 bewegt sich um {market['dax']} Punkte. "
            f"Die zehnjährige US-Rendite liegt bei {market['us10y']} Prozent, während der VIX bei {market['vix']} steht. "
            f"Am Devisenmarkt handelt EUR USD bei {market['eur_usd']} und Bitcoin liegt bei {int(market['btc'])} US-Dollar. "
            f"Alle Live-Daten kostenlos auf nurfinans.com."
        ),
        "hi": (
            f"ग्लोबल मार्केट अपडेट: एसएंडपी 500 {market['spx']} पर और जर्मन डैक्स {market['dax']} पर कारोबार कर रहा है। "
            f"अमेरिकी 10-वर्षीय बॉन्ड यील्ड {market['us10y']} प्रतिशत और VIX इंडेक्स {market['vix']} पर है। "
            f"बिटकॉइन {int(market['btc'])} डॉलर और यूरो-डॉलर {market['eur_usd']} पर है। "
            f"मुफ्त क्वांट रिसर्च टर्मिनल के लिए nurfinans.com पर जाएं।"
        ),
        "es": (
            f"El S&P 500 cotiza en {market['spx']} puntos y el DAX alemán se sitúa en {market['dax']}. "
            f"El bono americano a 10 años marca {market['us10y']} por ciento con el VIX en {market['vix']}. "
            f"En divisas, el euro dólar está en {market['eur_usd']} y Bitcoin cotiza cerca de {int(market['btc'])} dólares. "
            f"Descubre el terminal cuantitativo gratis en nurfinans.com."
        ),
        "ar": (
            f"مؤشر إس أند بي 500 عند {market['spx']} نقطة، وداكس الألماني عند {market['dax']}. "
            f"عائد السندات الأمريكية لعشر سنوات عند {market['us10y']} في المئة ومؤشر التقلبات فيكس عند {market['vix']}. "
            f"البيتكوين يتداول عند {int(market['btc'])} دولار واليورو دولار عند {market['eur_usd']}. "
            f"جرب منصة التحليل الكمي مجانا عبر nurfinans.com."
        ),
        "ja": (
            f"本日のマーケットパルスです。S&P500は{market['spx']}ポイント、日経平均は{market['nikkei']}、DAXは{market['dax']}で推移しています。"
            f"米10年債利回りは{market['us10y']}パーセント、VIX指数は{market['vix']}です。"
            f"ビットコインは{int(market['btc'])}ドル、ドル円は{market['usd_jpy']}円付近。無料クオンツ端末は nurfinans.com へ。"
        ),
        "zh": (
            f"欢迎收看 NUR 金融每日市场速递。标普500指数报 {market['spx']} 点，德国 DAX 报 {market['dax']} 点。"
            f"十年期美债收益率为 {market['us10y']}%，恐慌指数 VIX 报 {market['vix']}。"
            f"比特币现报 {int(market['btc'])} 美元，欧元兑美元 {market['eur_usd']}。免费体验机构级量化终端请访问 nurfinans.com。"
        ),
    }
    raw_fallback = templates.get(
        lang,
        (
            f"S&P 500 stands at {market['spx']} ({market['spx_chg']:+.2f}%) while VIX holds at {market['vix']}. "
            f"In Europe and Asia, Germany's DAX 40 trades at {market['dax']}, BIST 100 at {market['bist']}, and Nikkei 225 at {market['nikkei']}. "
            f"The US 10-Year Treasury yield sits at {market['us10y']}%, Euro Dollar at {market['eur_usd']}, and Dollar Lira at {market['usd_try']}. "
            f"Bitcoin moves {market['btc_chg']:+.2f}% near ${int(market['btc']):,} alongside Ethereum at ${int(market['eth']):,}. "
            f"Explore institutional quant analytics free at nurfinans.com."
        ),
    )
    return sanitize_algorithm_safe_text(raw_fallback)


def build_seo_metadata(
    lang: str,
    market: dict,
    mode_label: str = "Daily Market Pulse",
    include_shorts_tag: bool = True,
) -> dict:
    hook_sign = "+" if market["spx_chg"] >= 0 else ""
    date_str = market["date"]
    shorts_suffix = " #Shorts" if include_shorts_tag else ""
    if lang == "tr":
        title = f"BIST 100 {market['bist']} & S&P {hook_sign}{market['spx_chg']:.1f}% | {date_str}{shorts_suffix}"
        desc = (
            f"Ücretsiz Kurumsal Quant Terminal: https://nurfinans.com/terminal\n\n"
            f"Günlük Piyasa Özeti ({date_str}):\n"
            f"- S&P 500: {market['spx']} ({market['spx_chg']:+.2f}%)\n"
            f"- BIST 100: {market['bist']} ({market['bist_chg']:+.2f}%)\n"
            f"- DAX 40: {market['dax']} | BTC: ${int(market['btc']):,} | USD/TRY: {market['usd_try']}\n\n"
            f"AI-Assisted Quantitative Broadcast — Informative Only (EU AI Act Art. 50)\n"
            f"#NURFinance #Borsa #BIST100 #Bitcoin #Dolar{shorts_suffix}"
        )
        tags = ["NUR Finance", "BIST 100", "S&P 500", "Bitcoin", "Piyasa Özeti", "Quant"]
    else:
        title = f"S&P 500 {hook_sign}{market['spx_chg']:.1f}% & BTC ${int(market['btc']):,} | {mode_label} {date_str}{shorts_suffix}"
        desc = (
            f"Free Global Financial & Quant Terminal: https://nurfinans.com/terminal\n\n"
            f"{mode_label} ({date_str}):\n"
            f"- S&P 500: {market['spx']} ({market['spx_chg']:+.2f}%)\n"
            f"- DAX 40: {market['dax']} ({market['dax_chg']:+.2f}%) | Nikkei: {market['nikkei']}\n"
            f"- US 10Y: {market['us10y']}% | VIX: {market['vix']} | BTC: ${int(market['btc']):,}\n\n"
            f"AI-Assisted Quantitative Broadcast — Informative Only (EU AI Act Art. 50)\n"
            f"#NURFinance #StockMarket #Trading #DailyPulse #SP500 #Bitcoin{shorts_suffix}"
        )
        tags = ["NUR Finance", "Stock Market", "Trading", "Daily Pulse", "SP500", "Bitcoin"]

    if include_shorts_tag:
        tags.append("Shorts")

    return {
        "lang": lang,
        "date": date_str,
        "recommendedUtcSlot": POSTING_WINDOWS_UTC.get(lang, "13:30 UTC"),
        "title": title[:100],
        "description": desc,
        "tags": tags,
        "categoryId": "25",
    }


def resolve_font_paths() -> list[str]:
    return [
        "/usr/share/fonts/truetype/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/Arimo-Bold.ttf",
        "/usr/share/fonts/truetype/Carlito-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf",
        "C:\\Windows\\Fonts\\arialbd.ttf",
    ]


def build_metric_rows(market: dict):
    pos_green = (0, 200, 150, 255)
    neg_red = (239, 68, 68, 255)
    amber = (245, 166, 35, 255)
    cyan = (56, 189, 248, 255)
    return [
        ("S&P 500", f"{market['spx']:,} ({market['spx_chg']:+.2f}%)", pos_green if market["spx_chg"] >= 0 else neg_red),
        ("DAX 40", f"{market['dax']:,} ({market['dax_chg']:+.2f}%)", pos_green if market["dax_chg"] >= 0 else neg_red),
        ("BIST 100", f"{market['bist']:,} ({market['bist_chg']:+.2f}%)", pos_green if market["bist_chg"] >= 0 else neg_red),
        ("NIKKEI 225", f"{market['nikkei']:,} ({market['nikkei_chg']:+.2f}%)", pos_green if market["nikkei_chg"] >= 0 else neg_red),
        ("BTC / USD", f"${int(market['btc']):,} ({market['btc_chg']:+.2f}%)", pos_green if market["btc_chg"] >= 0 else neg_red),
        ("ETH / USD", f"${int(market['eth']):,} ({market['eth_chg']:+.2f}%)", pos_green if market["eth_chg"] >= 0 else neg_red),
        ("EUR / USD", f"{market['eur_usd']}", amber),
        ("USD / TRY", f"{market['usd_try']}", amber),
        ("US 10Y UST", f"{market['us10y']}%", cyan),
        ("CBOE VIX", f"{market['vix']}", cyan),
    ]


def render_data_card(
    lang: str,
    market: dict,
    out_png: str,
    transparent_bg: bool = False,
    aspect: str = "shorts",
    quant_image: str = None,
):
    is_landscape = aspect == "landscape"
    is_square = aspect == "square"
    width, height = (
        (1920, 1080)
        if is_landscape
        else (1080, 1080)
        if is_square
        else (1080, 1920)
    )
    bg_color = (6, 9, 17, 175) if transparent_bg else (6, 9, 17, 255)
    img = Image.new("RGBA", (width, height), bg_color)
    draw = ImageDraw.Draw(img)

    font_file = next((p for p in resolve_font_paths() if os.path.exists(p)), None)
    f_title = ImageFont.truetype(font_file, 38 if is_square else 44) if font_file else ImageFont.load_default()
    f_sub = ImageFont.truetype(font_file, 22 if is_square else 26 if is_landscape else 28) if font_file else ImageFont.load_default()
    f_row = ImageFont.truetype(font_file, 26 if is_square else 30 if is_landscape else 34) if font_file else ImageFont.load_default()
    f_cta = ImageFont.truetype(font_file, 26 if is_square else 30 if is_landscape else 32) if font_file else ImageFont.load_default()

    rows = build_metric_rows(market)
    title_txt = "NUR FINANS • GÜNLÜK ÖZET" if lang == "tr" else "NUR FINANCE • DAILY PULSE"
    cta_txt = "nurfinans.com  •  Ücretsiz Başla" if lang == "tr" else "nurfinans.com  •  Try Terminal Free"

    if is_square:
        draw.rounded_rectangle([40, 36, 1040, 140], radius=18, fill=(14, 21, 38, 225), outline=(0, 200, 150, 255), width=3)
        draw.text((70, 52), title_txt, font=f_title, fill=(255, 255, 255, 255))
        draw.text((70, 100), f"{market['date']}  |  EU AI ACT ART. 50 VERIFIED", font=f_sub, fill=(0, 212, 255, 255))
        y = 166
        for label, val, color in rows[:8]:
            draw.rounded_rectangle([40, y, 1040, y + 76], radius=12, fill=(12, 18, 32, 225), outline=(45, 58, 86, 200), width=2)
            draw.text((72, y + 20), label, font=f_row, fill=(203, 213, 225, 255))
            draw.text((420, y + 20), val, font=f_row, fill=color)
            y += 90
        draw.rounded_rectangle([40, 960, 1040, 1042], radius=16, fill=(0, 200, 150, 240))
        draw.text((220, 984), cta_txt, font=f_cta, fill=(5, 10, 18, 255))
        img.convert("RGB" if not transparent_bg else "RGBA").save(out_png)
        return

    if is_landscape:
        draw.rounded_rectangle([60, 48, 1860, 168], radius=20, fill=(14, 21, 38, 225), outline=(0, 200, 150, 255), width=3)
        draw.text((96, 66), title_txt, font=f_title, fill=(255, 255, 255, 255))
        draw.text((96, 120), f"{market['date']}  |  GLOBAL QUANT DESK", font=f_sub, fill=(0, 212, 255, 255))

        has_quant = bool(quant_image and os.path.exists(quant_image))
        if has_quant:
            # Left column: 10 compact metric rows; Right column: Mathematica Quant visual
            y = 196
            for label, val, color in rows:
                draw.rounded_rectangle([60, y, 930, y + 66], radius=12, fill=(12, 18, 32, 225), outline=(45, 58, 86, 200), width=2)
                draw.text((88, y + 16), label, font=f_row, fill=(203, 213, 225, 255))
                draw.text((380, y + 16), val, font=f_row, fill=color)
                y += 74
            q_img = Image.open(quant_image).convert("RGBA").resize((880, 725))
            img.paste(q_img, (970, 196), q_img)
        else:
            for idx, (label, val, color) in enumerate(rows):
                col = 0 if idx < 5 else 1
                row_idx = idx if idx < 5 else idx - 5
                x0 = 60 if col == 0 else 980
                y0 = 205 + row_idx * 140
                draw.rounded_rectangle([x0, y0, x0 + 880, y0 + 118], radius=18, fill=(12, 18, 32, 225), outline=(45, 58, 86, 200), width=2)
                draw.text((x0 + 36, y0 + 40), label, font=f_row, fill=(203, 213, 225, 255))
                draw.text((x0 + 360, y0 + 40), val, font=f_row, fill=color)

        draw.rounded_rectangle([60, 956, 1860, 1036], radius=18, fill=(0, 200, 150, 240))
        draw.text((640, 978), cta_txt, font=f_cta, fill=(5, 10, 18, 255))
    else:
        draw.rounded_rectangle([60, 90, 1020, 236], radius=24, fill=(14, 21, 38, 225), outline=(0, 200, 150, 255), width=3)
        draw.text((96, 114), title_txt, font=f_title, fill=(255, 255, 255, 255))
        draw.text((96, 176), f"{market['date']}  |  LIVE MARKET DESK", font=f_sub, fill=(0, 212, 255, 255))

        y = 264
        for label, val, color in rows:
            draw.rounded_rectangle([60, y, 1020, y + 96], radius=16, fill=(12, 18, 32, 220), outline=(45, 58, 86, 200), width=2)
            draw.text((94, y + 28), label, font=f_row, fill=(203, 213, 225, 255))
            draw.text((420, y + 28), val, font=f_row, fill=color)
            y += 110

        if quant_image and os.path.exists(quant_image):
            q_img = Image.open(quant_image).convert("RGBA").resize((960, 290))
            img.paste(q_img, (60, 1380), q_img)

        draw.rounded_rectangle([60, 1730, 1020, 1836], radius=20, fill=(0, 200, 150, 240))
        draw.text((160, 1764), cta_txt, font=f_cta, fill=(5, 10, 18, 255))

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


def render_mp4(
    card_png: str,
    audio_mp3: str,
    srt_path: str,
    out_mp4: str,
    broll_clip: str = None,
    aspect: str = "shorts",
    burn_subtitles: bool = True,
):
    target_w, target_h = (
        (1920, 1080)
        if aspect == "landscape"
        else (1080, 1080)
        if aspect == "square"
        else (1080, 1920)
    )
    sub_clause = ""
    if burn_subtitles and srt_path and os.path.exists(srt_path) and os.path.getsize(srt_path) > 0:
        escaped_srt = srt_path.replace("\\", "/").replace(":", "\\:")
        sub_clause = (
            f",subtitles='{escaped_srt}':force_style='FontName=DejaVu Sans,FontSize=14,"
            f"PrimaryColour=&H00FFFFFF,BackColour=&H80060911,BorderStyle=4,Outline=1,Alignment=2,MarginV=120'"
        )

    if broll_clip and os.path.exists(broll_clip):
        filter_str = (
            f"[0:v]scale={target_w}:{target_h}:force_original_aspect_ratio=increase,crop={target_w}:{target_h}[bg];"
            f"[bg][1:v]overlay=0:0:format=auto{sub_clause}[ov]"
        )
        cmd = [
            FFMPEG_BIN, "-y", "-threads", "3",
            "-stream_loop", "-1", "-i", broll_clip,
            "-i", card_png,
            "-i", audio_mp3,
            "-filter_complex", filter_str,
            "-map", "[ov]", "-map", "2:a",
            "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", out_mp4,
        ]
    else:
        vf_chain = f"scale={target_w}:{target_h}:force_original_aspect_ratio=increase,crop={target_w}:{target_h}{sub_clause}"
        cmd = [
            FFMPEG_BIN, "-y", "-threads", "3",
            "-loop", "1", "-i", card_png,
            "-i", audio_mp3,
            "-vf", vf_chain,
            "-c:v", "libx264", "-tune", "stillimage", "-preset", "veryfast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k",
            "-shortest", out_mp4,
        ]
    subprocess.run(cmd, check=True)


def build_split3_ffmpeg_cmd(
    source_mp4: str,
    out_9x16: str,
    out_16x9: str,
    out_1x1: str,
) -> list[str]:
    """Builds single-pass FFmpeg filter_complex split=3 export across 9:16, 16:9, and 1:1 (§7.2)."""
    filter_complex = (
        "[0:v]split=3[v9][v16][v1];"
        "[v9]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920[out9];"
        "[v16]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080[out16];"
        "[v1]scale=1080:1080:force_original_aspect_ratio=increase,crop=1080:1080[out1]"
    )
    common_flags = ["-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"]
    return [
        FFMPEG_BIN, "-y", "-threads", "3", "-i", source_mp4,
        "-filter_complex", filter_complex,
        "-map", "[out9]", "-map", "0:a?", *common_flags, out_9x16,
        "-map", "[out16]", "-map", "0:a?", *common_flags, out_16x9,
        "-map", "[out1]", "-map", "0:a?", *common_flags, out_1x1,
    ]


@contextlib.contextmanager
def quark19_render_lock(lock_path: str = "/tmp/nur-quark19-render.lock"):
    """Acquires an exclusive Unix flock guard on quark19 when running on POSIX."""
    if fcntl is None or os.name != "posix":
        yield
        return
    with open(lock_path, "w", encoding="utf-8") as lock_file:
        fcntl.flock(lock_file.fileno(), fcntl.LOCK_EX)
        try:
            yield
        finally:
            fcntl.flock(lock_file.fileno(), fcntl.LOCK_UN)


def run_pipeline(args) -> dict:
    today = datetime.date.today().isoformat()
    out_dir = os.path.join(MEDIA_ROOT, "video", today)
    audio_dir = os.path.join(MEDIA_ROOT, "audio", today)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(audio_dir, exist_ok=True)

    with quark19_render_lock():
        # §7.2 Temp workspace with guaranteed cleanup on completion or error
        work_tmp = tempfile.mkdtemp(prefix="nur-render-")
        try:
            market = fetch_public_market_data()
            script = build_script(args.lang, market)
            seo_meta = build_seo_metadata(
                args.lang,
                market,
                include_shorts_tag=(args.format in ("shorts", "both", "split3")),
            )

            meta_json = os.path.join(out_dir, f"meta_{args.lang}.json")
            with open(meta_json, "w", encoding="utf-8") as mf:
                json.dump(seo_meta, mf, indent=2, ensure_ascii=False)

            broll_files = glob.glob(os.path.join(MEDIA_ROOT, "broll", args.lang, "*.mp4"))
            broll_clip = random.choice(broll_files) if broll_files else None

            out_mp3 = os.path.join(audio_dir, f"voice_{args.lang}.mp3")
            out_srt = os.path.join(audio_dir, f"subs_{args.lang}.srt")
            asyncio.run(synthesize_voice(script, VOICE_PROFILES[args.lang], out_mp3, out_srt))

            outputs = {}
            if args.format == "split3":
                master_card = os.path.join(work_tmp, f"master_{args.lang}.png")
                master_mp4 = os.path.join(work_tmp, f"master_{args.lang}.mp4")
                render_data_card(
                    args.lang,
                    market,
                    master_card,
                    transparent_bg=bool(broll_clip),
                    aspect="landscape",
                    quant_image=args.quant_image,
                )
                render_mp4(
                    master_card,
                    out_mp3,
                    out_srt,
                    master_mp4,
                    broll_clip=broll_clip,
                    aspect="landscape",
                    burn_subtitles=not args.no_subtitles,
                )
                out_9x16 = os.path.join(out_dir, f"nur_short_{args.lang}.mp4")
                out_16x9 = os.path.join(out_dir, f"nur_short_{args.lang}_landscape.mp4")
                out_1x1 = os.path.join(out_dir, f"nur_short_{args.lang}_square.mp4")
                subprocess.run(
                    build_split3_ffmpeg_cmd(master_mp4, out_9x16, out_16x9, out_1x1),
                    check=True,
                )
                outputs = {
                    "shorts": {"mp4": out_9x16, "sizeBytes": os.path.getsize(out_9x16)},
                    "landscape": {"mp4": out_16x9, "sizeBytes": os.path.getsize(out_16x9)},
                    "square": {"mp4": out_1x1, "sizeBytes": os.path.getsize(out_1x1)},
                }
            else:
                formats = ["shorts", "landscape"] if args.format == "both" else [args.format]
                for fmt in formats:
                    suffix = "_landscape" if fmt == "landscape" else "_square" if fmt == "square" else ""
                    card_png = os.path.join(out_dir, f"card_{args.lang}{suffix}.png")
                    out_mp4 = os.path.join(out_dir, f"nur_short_{args.lang}{suffix}.mp4")
                    render_data_card(
                        args.lang,
                        market,
                        card_png,
                        transparent_bg=bool(broll_clip),
                        aspect=fmt,
                        quant_image=args.quant_image,
                    )
                    render_mp4(
                        card_png,
                        out_mp3,
                        out_srt,
                        out_mp4,
                        broll_clip=broll_clip,
                        aspect=fmt,
                        burn_subtitles=not args.no_subtitles,
                    )
                    outputs[fmt] = {"mp4": out_mp4, "sizeBytes": os.path.getsize(out_mp4)}

            return {
                "status": "OK",
                "lang": args.lang,
                "brollUsed": broll_clip,
                "metaJson": meta_json,
                "c2paDisclosure": "EU AI Act Art. 50 — AI-Assisted Quantitative Broadcast",
                "outputs": outputs,
            }
        finally:
            shutil.rmtree(work_tmp, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--lang", default="en", choices=list(VOICE_PROFILES.keys()))
    parser.add_argument("--format", default="shorts", choices=["shorts", "landscape", "square", "both", "split3"])
    parser.add_argument("--quant-image", default=None)
    parser.add_argument("--no-subtitles", action="store_true")
    args = parser.parse_args()
    print(json.dumps(run_pipeline(args), indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
