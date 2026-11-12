#!/usr/bin/env python3
"""
NUR FINANCE — YOUTUBE DATA API v3 SAFE UPLOADER (OPSEC RAM-ONLY)
Reads generated video + meta_<lang>.json from daily_shorts.py.
Never reads or stores OAuth tokens on quark19 NFS disk unless explicitly chosen;
expects OAuth authorized-user JSON in RAM via env var YOUTUBE_OAUTH_JSON_<LANG>
or YOUTUBE_OAUTH_JSON when --publish is passed.
"""

import argparse
import json
import os
import sys


def infer_video_aspect(video_path: str, explicit_aspect: str = "auto") -> str:
    if explicit_aspect in ("9:16", "16:9", "1:1"):
        return explicit_aspect
    lower = os.path.basename(video_path).lower()
    if "_landscape" in lower or "16x9" in lower:
        return "16:9"
    if "_square" in lower or "1x1" in lower:
        return "1:1"
    return "9:16"


def build_watch_url(video_id: str | None, aspect: str) -> str:
    if aspect == "9:16":
        return f"https://www.youtube.com/shorts/{video_id}"
    return f"https://www.youtube.com/watch?v={video_id}"


def build_upload_body(meta: dict, privacy: str = "private", aspect: str = "9:16") -> dict:
    default_title = "NUR Finance Daily Pulse #Shorts" if aspect == "9:16" else "NUR Finance Daily Market Briefing"
    title = str(meta.get("title", default_title))
    if aspect != "9:16":
        title = title.replace(" #Shorts", "").replace("#Shorts", "").strip()
    title = title[:100]

    description = str(meta.get("description", "Free Quant Terminal: https://nurfinans.com/terminal"))
    tags = [str(t) for t in meta.get("tags", ["NURFinance", "MarketPulse"])]
    if aspect != "9:16":
        tags = [t for t in tags if t.lower() != "shorts"]
    tags = tags[:15]

    return {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": str(meta.get("categoryId", "25")),
            "defaultLanguage": str(meta.get("lang", "en")),
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }


def validate_upload_bundle(
    video_path: str,
    meta_path: str,
    privacy: str = "private",
    aspect: str = "auto",
) -> dict:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")
    if not os.path.exists(meta_path):
        raise FileNotFoundError(f"Metadata JSON not found: {meta_path}")
    resolved_aspect = infer_video_aspect(video_path, explicit_aspect=aspect)
    with open(meta_path, "r", encoding="utf-8") as mf:
        meta = json.load(mf)
    body = build_upload_body(meta, privacy=privacy, aspect=resolved_aspect)
    return {
        "videoPath": video_path,
        "aspect": resolved_aspect,
        "videoSizeBytes": os.path.getsize(video_path),
        "body": body,
    }


def publish_to_youtube(video_path: str, body: dict, lang: str, aspect: str = "9:16") -> dict:
    token_env = f"YOUTUBE_OAUTH_JSON_{lang.upper()}"
    raw_oauth = os.environ.get(token_env) or os.environ.get("YOUTUBE_OAUTH_JSON", "")
    if not raw_oauth.strip():
        raise RuntimeError(f"Missing RAM-only OAuth JSON in env var {token_env} or YOUTUBE_OAUTH_JSON")

    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    creds_info = json.loads(raw_oauth)
    creds = Credentials.from_authorized_user_info(
        creds_info, scopes=["https://www.googleapis.com/auth/youtube.upload"]
    )
    youtube = build("youtube", "v3", credentials=creds)
    media = MediaFileUpload(video_path, mimetype="video/mp4", resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = request.execute()
    video_id = response.get("id")
    return {
        "status": "UPLOADED",
        "aspect": aspect,
        "videoId": video_id,
        "watchUrl": build_watch_url(video_id, aspect),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True)
    parser.add_argument("--meta", required=True)
    parser.add_argument("--lang", default="en")
    parser.add_argument("--aspect", default="auto", choices=["auto", "9:16", "16:9", "1:1"])
    parser.add_argument("--privacy", default="unlisted", choices=["public", "unlisted", "private"])
    parser.add_argument("--publish", action="store_true", help="Actually upload via YouTube Data API v3; defaults to dry-run.")
    args = parser.parse_args()

    bundle = validate_upload_bundle(args.video, args.meta, privacy=args.privacy, aspect=args.aspect)
    if not args.publish:
        print(json.dumps({"status": "DRY_RUN_OK", **bundle}, indent=2, ensure_ascii=False))
        return

    res = publish_to_youtube(args.video, bundle["body"], lang=args.lang, aspect=bundle["aspect"])
    print(json.dumps(res, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"status": "ERROR", "error": str(exc)}), file=sys.stderr)
        sys.exit(1)
