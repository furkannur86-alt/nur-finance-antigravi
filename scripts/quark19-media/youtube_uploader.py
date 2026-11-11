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


def build_upload_body(meta: dict, privacy: str = "private") -> dict:
    title = str(meta.get("title", "NUR Finance Daily Pulse #Shorts"))[:100]
    description = str(meta.get("description", "Free Quant Terminal: https://nurfinance.com"))
    tags = [str(t) for t in meta.get("tags", ["NURFinance", "Shorts"])][:15]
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


def validate_upload_bundle(video_path: str, meta_path: str, privacy: str = "private") -> dict:
    if not os.path.exists(video_path):
        raise FileNotFoundError(f"Video not found: {video_path}")
    if not os.path.exists(meta_path):
        raise FileNotFoundError(f"Metadata JSON not found: {meta_path}")
    with open(meta_path, "r", encoding="utf-8") as mf:
        meta = json.load(mf)
    body = build_upload_body(meta, privacy=privacy)
    return {
        "videoPath": video_path,
        "videoSizeBytes": os.path.getsize(video_path),
        "body": body,
    }


def publish_to_youtube(video_path: str, body: dict, lang: str) -> dict:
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
    return {
        "status": "UPLOADED",
        "videoId": response.get("id"),
        "watchUrl": f"https://www.youtube.com/shorts/{response.get('id')}",
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--video", required=True)
    parser.add_argument("--meta", required=True)
    parser.add_argument("--lang", default="en")
    parser.add_argument("--privacy", default="unlisted", choices=["public", "unlisted", "private"])
    parser.add_argument("--publish", action="store_true", help="Actually upload via YouTube Data API v3; defaults to dry-run.")
    args = parser.parse_args()

    bundle = validate_upload_bundle(args.video, args.meta, privacy=args.privacy)
    if not args.publish:
        print(json.dumps({"status": "DRY_RUN_OK", **bundle}, indent=2, ensure_ascii=False))
        return

    res = publish_to_youtube(args.video, bundle["body"], lang=args.lang)
    print(json.dumps(res, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(json.dumps({"status": "ERROR", "error": str(exc)}), file=sys.stderr)
        sys.exit(1)

