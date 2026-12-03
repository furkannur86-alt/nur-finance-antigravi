#!/usr/bin/env python3
"""
NUR Finance Media Empire — Multi-Platform Real MP4 Auto-Uploader CLI
Reads tokens safely from .env.local (never prints secrets) and supports:
  - Telegram Channel:  Real MP4 multipart upload via Bot API sendVideo
  - YouTube (Shorts/16:9): OAuth2 refresh + YouTube Data API v3 resumable MP4 upload
  - Instagram Reels:   Meta Graph API container create + publish (requires hosted --video-url)
  - TikTok:            Content Posting API v2 FILE_UPLOAD init + chunk push

Usage:
  python scripts/studio/upload_social_videos.py --check
  python scripts/studio/upload_social_videos.py --platform telegram --video "C:\\...\\EP01.mp4" --title "..." --caption "..." --dry-run
"""

import argparse
import json
import mimetypes
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENV_LOCAL = ROOT / ".env.local"

FORBIDDEN_TERMS = [
    r"\bPoUW\b",
    r"\$NUR\b",
    r"54_751_113",
    r"€9\.90",
    r"Zero-PII",
    r"0\.15m\s*SAR",
]

PLATFORM_ENV_REQUIREMENTS = {
    "telegram": ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"],
    "youtube": ["YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN"],
    "instagram": ["META_ACCESS_TOKEN", "IG_BUSINESS_ACCOUNT_ID"],
    "tiktok": ["TIKTOK_ACCESS_TOKEN"],
}


def load_env_file(path: Path) -> dict[str, str]:
    env: dict[str, str] = {}
    if not path.exists():
        return env
    for line in path.read_text(encoding="utf-8").splitlines():
        s = line.strip()
        if not s or s.startswith("#") or "=" not in s:
            continue
        k, v = s.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if v and not v.lower().startswith(("your_", "replace", "todo", "placeholder", "xxx")):
            env[k] = v
    return env


def get_env(env_map: dict[str, str], key: str) -> str:
    return os.environ.get(key) or env_map.get(key, "")


def check_gate_a(text: str) -> list[str]:
    hits = []
    for pat in FORBIDDEN_TERMS:
        if re.search(pat, text, flags=re.IGNORECASE):
            hits.append(pat)
    return hits


def print_readiness(env_map: dict[str, str]):
    print("=== NUR FINANCE SOCIAL AUTO-UPLOAD READINESS ===")
    for plat, req_keys in PLATFORM_ENV_REQUIREMENTS.items():
        missing = [k for k in req_keys if not get_env(env_map, k)]
        status = "READY (LIVE)" if not missing else f"MISSING: {', '.join(missing)}"
        print(f"  {plat:<12} -> {status}")


def build_multipart(fields: dict[str, str], file_field: str, file_path: Path) -> tuple[bytes, str]:
    boundary = f"----NurFinanceBoundary{uuid.uuid4().hex}"
    chunks: list[bytes] = []
    for k, v in fields.items():
        chunks.append(f"--{boundary}\r\n".encode())
        chunks.append(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode())
        chunks.append(v.encode("utf-8"))
        chunks.append(b"\r\n")
    ctype = mimetypes.guess_type(str(file_path))[0] or "video/mp4"
    chunks.append(f"--{boundary}\r\n".encode())
    chunks.append(
        f'Content-Disposition: form-data; name="{file_field}"; filename="{file_path.name}"\r\n'.encode()
    )
    chunks.append(f"Content-Type: {ctype}\r\n\r\n".encode())
    chunks.append(file_path.read_bytes())
    chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode())
    return b"".join(chunks), f"multipart/form-data; boundary={boundary}"


def upload_telegram(env_map: dict[str, str], video: Path, caption: str, dry_run: bool):
    token = get_env(env_map, "TELEGRAM_BOT_TOKEN")
    chat_id = get_env(env_map, "TELEGRAM_CHAT_ID")
    if dry_run:
        print(f"[DRY-RUN][telegram] Video={video.name} ({video.stat().st_size // 1024} KB) | Caption={len(caption)} chars | Ready={bool(token and chat_id)}")
        return
    if not token or not chat_id:
        raise SystemExit("ERROR: Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env.local first.")
    body, content_type = build_multipart(
        {
            "chat_id": chat_id,
            "caption": caption[:1024],
            "parse_mode": "HTML",
            "supports_streaming": "true",
        },
        "video",
        video,
    )
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendVideo",
        data=body,
        headers={"Content-Type": content_type},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        msg_id = data.get("result", {}).get("message_id")
        print(f"[LIVE OK][telegram] Published MP4 video -> message_id={msg_id}")


def refresh_youtube_token(client_id: str, client_secret: str, refresh_token: str) -> str:
    payload = urllib.parse.urlencode({
        "client_id": client_id,
        "client_secret": client_secret,
        "refresh_token": refresh_token,
        "grant_type": "refresh_token",
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://oauth2.googleapis.com/token",
        data=payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        return data["access_token"]


def upload_youtube(
    env_map: dict[str, str],
    video: Path,
    title: str,
    caption: str,
    tags: list[str],
    privacy: str,
    dry_run: bool,
):
    cid = get_env(env_map, "YOUTUBE_CLIENT_ID")
    csec = get_env(env_map, "YOUTUBE_CLIENT_SECRET")
    rtok = get_env(env_map, "YOUTUBE_REFRESH_TOKEN")
    if dry_run:
        print(f"[DRY-RUN][youtube] Video={video.name} ({video.stat().st_size // 1024} KB) | Title={title!r} | Privacy={privacy} | Ready={bool(cid and csec and rtok)}")
        return
    if not (cid and csec and rtok):
        raise SystemExit("ERROR: Set YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN in .env.local first.")
    access_token = refresh_youtube_token(cid, csec, rtok)
    metadata = json.dumps({
        "snippet": {
            "title": title[:100],
            "description": caption[:5000],
            "tags": tags[:15],
            "categoryId": "25",  # News & Politics
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
        },
    }).encode("utf-8")
    file_bytes = video.read_bytes()
    init_req = urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        data=metadata,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": str(len(file_bytes)),
            "X-Upload-Content-Type": "video/mp4",
        },
        method="POST",
    )
    with urllib.request.urlopen(init_req, timeout=60) as init_resp:
        upload_url = init_resp.headers["Location"]

    put_req = urllib.request.Request(
        upload_url,
        data=file_bytes,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "video/mp4",
            "Content-Length": str(len(file_bytes)),
        },
        method="PUT",
    )
    with urllib.request.urlopen(put_req, timeout=300) as put_resp:
        res = json.loads(put_resp.read().decode("utf-8"))
        vid = res.get("id")
        print(f"[LIVE OK][youtube] Uploaded -> https://youtube.com/watch?v={vid} ({privacy})")


def upload_instagram(env_map: dict[str, str], video_url: str, caption: str, dry_run: bool):
    token = get_env(env_map, "META_ACCESS_TOKEN")
    ig_id = get_env(env_map, "IG_BUSINESS_ACCOUNT_ID")
    if dry_run:
        print(f"[DRY-RUN][instagram] VideoURL={video_url or '<needs public HTTPS MP4 URL>'} | Caption={len(caption)} chars | Ready={bool(token and ig_id)}")
        return
    if not (token and ig_id):
        raise SystemExit("ERROR: Set META_ACCESS_TOKEN and IG_BUSINESS_ACCOUNT_ID in .env.local first.")
    if not video_url:
        raise SystemExit("ERROR: Instagram Graph API requires a public HTTPS --video-url.")
    create_data = urllib.parse.urlencode({
        "media_type": "REELS",
        "video_url": video_url,
        "caption": caption[:2200],
        "access_token": token,
    }).encode("utf-8")
    with urllib.request.urlopen(
        urllib.request.Request(f"https://graph.facebook.com/v21.0/{ig_id}/media", data=create_data, method="POST"),
        timeout=60,
    ) as r1:
        container_id = json.loads(r1.read().decode("utf-8"))["id"]
    pub_data = urllib.parse.urlencode({"creation_id": container_id, "access_token": token}).encode("utf-8")
    with urllib.request.urlopen(
        urllib.request.Request(f"https://graph.facebook.com/v21.0/{ig_id}/media_publish", data=pub_data, method="POST"),
        timeout=60,
    ) as r2:
        media_id = json.loads(r2.read().decode("utf-8")).get("id")
        print(f"[LIVE OK][instagram] Published Reel -> media_id={media_id}")


def upload_tiktok(env_map: dict[str, str], video: Path, title: str, dry_run: bool):
    token = get_env(env_map, "TIKTOK_ACCESS_TOKEN")
    if dry_run:
        print(f"[DRY-RUN][tiktok] Video={video.name} ({video.stat().st_size // 1024} KB) | Title={title!r} | Ready={bool(token)}")
        return
    if not token:
        raise SystemExit("ERROR: Set TIKTOK_ACCESS_TOKEN in .env.local first.")
    size = video.stat().st_size
    init_body = json.dumps({
        "post_info": {
            "title": title[:2200],
            "privacy_level": "SELF_ONLY",
            "disable_duet": False,
            "disable_comment": False,
            "disable_stitch": False,
        },
        "source_info": {
            "source": "FILE_UPLOAD",
            "video_size": size,
            "chunk_size": size,
            "total_chunk_count": 1,
        },
    }).encode("utf-8")
    req = urllib.request.Request(
        "https://open.tiktokapis.com/v2/post/publish/video/init/",
        data=init_body,
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json; charset=UTF-8",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
        upload_url = data["data"]["upload_url"]
        publish_id = data["data"]["publish_id"]
    put_req = urllib.request.Request(
        upload_url,
        data=video.read_bytes(),
        headers={
            "Content-Type": "video/mp4",
            "Content-Range": f"bytes 0-{size - 1}/{size}",
        },
        method="PUT",
    )
    with urllib.request.urlopen(put_req, timeout=300):
        print(f"[LIVE OK][tiktok] Uploaded draft video -> publish_id={publish_id}")


def main():
    parser = argparse.ArgumentParser(description="NUR Finance Multi-Platform MP4 Auto-Uploader")
    parser.add_argument("--check", action="store_true", help="Check .env.local readiness for all platforms")
    parser.add_argument("--platform", choices=["telegram", "youtube", "instagram", "tiktok"])
    parser.add_argument("--video", help="Path to local MP4 video file")
    parser.add_argument("--video-url", default="", help="Public HTTPS MP4 URL (for Instagram Graph API)")
    parser.add_argument("--title", default="NUR Finance Sovereign Terminal Tour")
    parser.add_argument("--caption", default="NUR Finance Terminal — Live Institutional Telemetry | nurfinans.com | C2PA 2.1 Informational Only")
    parser.add_argument("--tags", default="NURFinance,FinTech,AI,TradingTerminal,Markets")
    parser.add_argument("--privacy", choices=["unlisted", "private", "public"], default="unlisted")
    parser.add_argument("--dry-run", action="store_true", help="Validate without publishing")
    args = parser.parse_args()

    env_map = load_env_file(ENV_LOCAL)
    if args.check:
        print_readiness(env_map)
        return

    if not args.platform:
        parser.error("--platform is required unless --check is passed")

    hits = check_gate_a(args.title + "\n" + args.caption)
    if hits:
        raise SystemExit(f"GATE A COMPLIANCE BLOCK: Forbidden pattern(s) detected: {hits}")

    video_path = Path(args.video) if args.video else None
    if args.platform in ("telegram", "youtube", "tiktok"):
        if not video_path or not video_path.exists():
            raise SystemExit(f"ERROR: Video file not found: {args.video}")

    if args.platform == "telegram":
        upload_telegram(env_map, video_path, args.caption, args.dry_run)
    elif args.platform == "youtube":
        upload_youtube(
            env_map,
            video_path,
            args.title,
            args.caption,
            [t.strip() for t in args.tags.split(",") if t.strip()],
            args.privacy,
            args.dry_run,
        )
    elif args.platform == "instagram":
        upload_instagram(env_map, args.video_url, args.caption, args.dry_run)
    elif args.platform == "tiktok":
        upload_tiktok(env_map, video_path, args.title, args.dry_run)


if __name__ == "__main__":
    main()

