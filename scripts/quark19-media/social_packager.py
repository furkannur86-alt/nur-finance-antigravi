#!/usr/bin/env python3
"""
NUR FINANCE — OMNICHANNEL SOCIAL PACKAGER (YouTube · TikTok · Reels · X · LinkedIn · Telegram)
Reads rendered MP4 + meta_<lang>.json from daily_shorts.py and creates ready-to-upload
platform bundles with algorithm-safe captions, EU AI Act Art. 50 / C2PA disclosures,
TikTok Content Posting API v2 JSON, and optional RAM-only Telegram Bot publishing.
"""

import argparse
import json
import os
import re
import shutil
import sys
import urllib.request

DISCLOSURES = {
    "en": "C2PA 2.1 AI-assisted broadcast · Informational market analytics only (not financial advice, §32 KWG).",
    "tr": "C2PA 2.1 yapay zeka destekli yayın · Yalnızca bilgilendirme amaçlı piyasa analitiğidir (yatırım tavsiyesi değildir).",
    "de": "C2PA 2.1 KI-gestützte Sendung · Nur Informationszwecke, keine Anlageberatung (§32 KWG).",
    "ar": "بث معزز بالذكاء الاصطناعي C2PA 2.1 · تحليلات سوقية معلوماتية فقط وليست نصيحة استثمارية.",
    "zh": "C2PA 2.1 AI辅助播报 · 仅供参考的市场数据分析，不构成投资建议。",
    "ja": "C2PA 2.1 AI支援配信 · 情報提供のみを目的とした市場分析であり、投資助言ではありません。",
    "hi": "C2PA 2.1 AI-सहायता प्राप्त प्रसारण · केवल सूचनात्मक बाजार विश्लेषण (वित्तीय सलाह नहीं)।",
    "es": "Emisión asistida por IA C2PA 2.1 · Solo análisis informativo de mercado (no es asesoramiento financiero).",
}

BANNED_PATTERNS = [
    (re.compile(r"\bguaranteed\b", re.I), "historically modeled"),
    (re.compile(r"\bbuy immediately\b", re.I), "monitor institutional liquidity"),
    (re.compile(r"\b100x\b", re.I), "high-beta asymmetric"),
    (re.compile(r"\bfinancial advice\b", re.I), "informational market analytics"),
]

PLATFORM_LIMITS = {
    "youtube_shorts": {"aspect": "9:16", "max_chars": 5000, "max_tags": 5},
    "tiktok": {"aspect": "9:16", "max_chars": 2200, "max_tags": 5},
    "instagram_reels": {"aspect": "9:16", "max_chars": 2200, "max_tags": 7},
    "x_twitter": {"aspect": "16:9", "max_chars": 280, "max_tags": 2},
    "linkedin": {"aspect": "16:9", "max_chars": 3000, "max_tags": 4},
    "telegram": {"aspect": "9:16", "max_chars": 1024, "max_tags": 3},
}


def sanitize_text(text: str) -> str:
    out = text
    for pat, repl in BANNED_PATTERNS:
        out = pat.sub(repl, out)
    return out


def truncate_safe(text: str, limit: int) -> str:
    if len(text) <= limit:
        return text
    return text[: max(0, limit - 1)].rstrip() + "…"


def build_social_packages(meta: dict, terminal_url: str = "https://nurfinans.com/terminal") -> dict:
    lang = str(meta.get("lang", "en")).lower()
    disclosure = DISCLOSURES.get(lang, DISCLOSURES["en"])
    raw_title = sanitize_text(str(meta.get("title", "NUR Finance Daily Market Pulse")))
    raw_desc = sanitize_text(str(meta.get("description", "Institutional cross-asset market telemetry.")))
    raw_tags = [str(t).lstrip("#") for t in meta.get("tags", ["NURFinance", "Markets", "Macro"])]

    packages = {}
    for platform, cfg in PLATFORM_LIMITS.items():
        extra_tags = []
        if platform == "youtube_shorts":
            extra_tags = ["Shorts"]
        elif platform == "tiktok":
            extra_tags = ["FinTok", "MarketPulse"]
        elif platform == "instagram_reels":
            extra_tags = ["Reels"]

        seen = []
        for tag in raw_tags + extra_tags:
            clean_tag = re.sub(r"[^A-Za-z0-9_\u00C0-\u024F\u0400-\u04FF\u0600-\u06FF\u4E00-\u9FFF]", "", tag)
            if clean_tag and f"#{clean_tag}" not in seen:
                seen.append(f"#{clean_tag}")
        tags = seen[: cfg["max_tags"]]
        tag_line = " ".join(tags)

        if platform == "x_twitter":
            suffix = f" {terminal_url} {tag_line}".strip()
            body_budget = max(40, cfg["max_chars"] - len(suffix) - 1)
            caption = f"{truncate_safe(raw_title, body_budget)} {suffix}".strip()
        elif platform == "telegram":
            caption = truncate_safe(
                f"<b>⚡ NUR FINANCE ({lang.upper()})</b>\n\n<b>{raw_title}</b>\n{raw_desc}\n\n🔗 {terminal_url}\n<i>{disclosure}</i>\n{tag_line}",
                cfg["max_chars"],
            )
        else:
            caption = truncate_safe(
                f"{raw_title}\n\n{raw_desc}\n\nTerminal: {terminal_url}\n{disclosure}\n\n{tag_line}",
                cfg["max_chars"],
            )

        payload = {
            "platform": platform,
            "language": lang,
            "aspectRatio": cfg["aspect"],
            "title": truncate_safe(raw_title, 100),
            "caption": caption,
            "hashtags": tags,
            "charCount": len(caption),
            "maxChars": cfg["max_chars"],
            "c2paDisclosure": disclosure,
        }
        if platform == "tiktok":
            payload["tiktokApiV2InitPayload"] = {
                "post_info": {
                    "title": truncate_safe(caption, 2200),
                    "privacy_level": "SELF_ONLY",
                    "disable_duet": False,
                    "disable_comment": False,
                    "disable_stitch": False,
                    "is_aigc": True,
                },
                "source_info": {
                    "source": "FILE_UPLOAD",
                },
            }
        packages[platform] = payload

    return packages


def export_bundle_to_disk(video_path: str, meta_path: str, out_dir: str, copy_video: bool = True) -> dict:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")
    if not os.path.exists(meta_path):
        raise FileNotFoundError(f"Metadata JSON not found: {meta_path}")

    with open(meta_path, "r", encoding="utf-8") as mf:
        meta = json.load(mf)

    packages = build_social_packages(meta)
    os.makedirs(out_dir, exist_ok=True)
    exported = {}

    for platform, pkg in packages.items():
        pdir = os.path.join(out_dir, platform)
        os.makedirs(pdir, exist_ok=True)

        caption_path = os.path.join(pdir, "caption.txt")
        with open(caption_path, "w", encoding="utf-8") as cf:
            cf.write(pkg["caption"] + "\n")

        json_path = os.path.join(pdir, "package.json")
        with open(json_path, "w", encoding="utf-8") as jf:
            json.dump(pkg, jf, indent=2, ensure_ascii=False)

        target_video = None
        if copy_video:
            target_video = os.path.join(pdir, os.path.basename(video_path))
            shutil.copy2(video_path, target_video)

        exported[platform] = {
            "dir": pdir,
            "captionFile": caption_path,
            "packageJson": json_path,
            "videoFile": target_video,
        }

    manifest_path = os.path.join(out_dir, "omnichannel_manifest.json")
    manifest = {
        "sourceVideo": video_path,
        "sourceMeta": meta_path,
        "platforms": exported,
    }
    with open(manifest_path, "w", encoding="utf-8") as outf:
        json.dump(manifest, outf, indent=2, ensure_ascii=False)

    return {"manifestPath": manifest_path, "platforms": list(packages.keys()), "packages": packages}


def publish_telegram_text(caption_html: str) -> dict:
    bot_token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
    if not bot_token or not chat_id:
        raise RuntimeError("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in environment")

    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    data = json.dumps(
        {"chat_id": chat_id, "text": caption_html, "parse_mode": "HTML"}
    ).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    parser = argparse.ArgumentParser(description="Package NUR Finance video for YouTube, TikTok, Reels, X, LinkedIn & Telegram")
    parser.add_argument("--video", required=True, help="Path to rendered MP4 from daily_shorts.py")
    parser.add_argument("--meta", required=True, help="Path to meta_<lang>.json from daily_shorts.py")
    parser.add_argument("--out-dir", default=os.path.expanduser("~/nur-media/social-bundles/latest"))
    parser.add_argument("--no-copy-video", action="store_true", help="Write caption/JSON packages without duplicating MP4")
    parser.add_argument("--publish-telegram", action="store_true", help="Send HTML announcement via Telegram Bot API")
    args = parser.parse_args()

    result = export_bundle_to_disk(
        args.video,
        args.meta,
        args.out_dir,
        copy_video=not args.no_copy_video,
    )
    if args.publish_telegram:
        tg_res = publish_telegram_text(result["packages"]["telegram"]["caption"])
        result["telegramDispatch"] = tg_res

    print(json.dumps({"status": "PACKAGED_OK", "manifestPath": result["manifestPath"], "platforms": result["platforms"]}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"status": "ERROR", "error": str(exc)}), file=sys.stderr)
        sys.exit(1)

