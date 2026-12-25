#!/usr/bin/env python3
"""Export public YouTube Shorts metadata for each configured Akela channel.

Uses yt-dlp with --skip-download: it does not download video/audio or access
private/unlisted content. No cookies or account credentials are used.
"""
from __future__ import annotations
import json, re, shutil, subprocess, sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CHANNELS = [
    ("akelayoutuber", "https://www.youtube.com/@akelayoutuber/shorts"),
    ("akelayoutuberofficial", "https://www.youtube.com/@akelayoutuberofficial/shorts"),
    ("bhaikejugad", "https://www.youtube.com/@bhaikejugad/shorts"),
]

def pick_thumbnail(info: dict[str, Any]) -> str:
    thumbs = info.get("thumbnails") or []
    if isinstance(thumbs, list):
        valid = [x for x in thumbs if isinstance(x, dict) and x.get("url")]
        if valid:
            valid.sort(key=lambda x: (int(x.get("width") or 0), int(x.get("height") or 0)), reverse=True)
            return str(valid[0]["url"])
    return str(info.get("thumbnail") or "")

def date_text(info: dict[str, Any]) -> str:
    raw = str(info.get("release_date") or info.get("upload_date") or "").strip()
    if re.fullmatch(r"\d{8}", raw):
        return f"{raw[:4]}-{raw[4:6]}-{raw[6:8]}"
    ts = info.get("release_timestamp") or info.get("timestamp")
    if isinstance(ts, (int, float)) and ts > 0:
        return datetime.fromtimestamp(ts, timezone.utc).date().isoformat()
    return ""

def paragraphs(value: str) -> list[str]:
    value = value.replace("\\r\\n", "\\n").replace("\\r", "\\n").strip()
    return [x.strip() for x in re.split(r"\\n\\s*\\n", value) if x.strip()]

def duration_text(info: dict[str, Any]) -> str:
    seconds = info.get("duration")
    if not isinstance(seconds, (int, float)) or seconds < 0:
        return str(info.get("duration_string") or "")
    total = int(seconds)
    mins, secs = divmod(total, 60)
    hours, mins = divmod(mins, 60)
    return f"{hours}:{mins:02d}:{secs:02d}" if hours else f"{mins}:{secs:02d}"

def to_video(info: dict[str, Any], channel_slug: str) -> dict[str, Any] | None:
    video_id = str(info.get("id") or "").strip()
    title = str(info.get("title") or "").strip()
    if not video_id or not title:
        return None
    url = f"https://www.youtube.com/shorts/{video_id}"
    prefix = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:48]
    description = str(info.get("description") or "")
    paras = paragraphs(description)
    views, likes = info.get("view_count"), info.get("like_count")
    return {
        "slug": f"{prefix or 'short'}-{video_id}",
        "channelSlug": channel_slug,
        "channel": str(info.get("channel") or info.get("uploader") or channel_slug),
        "title": title,
        "platform": "youtube-shorts",
        "isShort": True,
        "videoUrl": url,
        "publishedAt": date_text(info),
        "views": int(views) if isinstance(views, (int, float)) and views >= 0 else None,
        "likes": int(likes) if isinstance(likes, (int, float)) and likes >= 0 else None,
        "duration": duration_text(info),
        "category": str((info.get("categories") or ["YouTube Shorts"])[0]),
        "tags": [str(x) for x in (info.get("tags") or [])[:30]],
        "thumbnailUrl": pick_thumbnail(info),
        "summary": paras[0][:360] if paras else "Original public YouTube Short. Open the original video to watch.",
        "descriptionSource": "youtube-shorts",
        "article": paras,
        "keyPoints": [],
        "sources": [{"label": "Original video on YouTube", "url": url}],
    }

def main() -> int:
    executable = shutil.which("yt-dlp")
    if not executable:
        print("yt-dlp is missing. Install with: python -m pip install -U yt-dlp")
        return 2
    download = Path.home() / "storage" / "shared" / "Download"
    output_dir = (download / "AkelaDailyYouTubeShortsArchive") if download.exists() else (Path.home() / "AkelaDailyYouTubeShortsArchive")
    output_dir.mkdir(parents=True, exist_ok=True)
    output_file = output_dir / "creator-content.js"
    raw_file = output_dir / "all-channel-shorts.ndjson"
    error_file = output_dir / "export-errors.log"
    if output_file.exists():
        backup = output_dir / ("creator-content.backup-" + datetime.now().strftime("%Y%m%d-%H%M%S") + ".js")
        shutil.copy2(output_file, backup)
        print("BACKUP:", backup)
    all_videos: dict[str, dict[str, Any]] = {}
    raw_count = 0
    with raw_file.open("w", encoding="utf-8") as raw, error_file.open("w", encoding="utf-8") as errors:
        for slug, url in CHANNELS:
            print(f"\\nCHANNEL: {slug}\\nSOURCE: {url}")
            command = [executable, "--ignore-config", "--ignore-errors", "--no-warnings", "--no-progress",
                       "--skip-download", "--dump-json", "--yes-playlist", url]
            try:
                process = subprocess.Popen(command, stdout=subprocess.PIPE, stderr=errors, text=True,
                                           encoding="utf-8", errors="replace", bufsize=1)
                assert process.stdout is not None
                channel_count = 0
                for line in process.stdout:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        info = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    raw.write(json.dumps({"channelSlug": slug, "metadata": info}, ensure_ascii=False) + "\\n")
                    raw.flush()
                    raw_count += 1
                    duration = info.get("duration")
                    if isinstance(duration, (int, float)) and duration > 180:
                        continue
                    video = to_video(info, slug)
                    if video:
                        all_videos[str(info.get("id"))] = video
                        channel_count += 1
                        print(f"SHORT {channel_count}: {video['title'][:90]}", flush=True)
                code = process.wait()
                print(f"CHANNEL_COMPLETE: {slug} | shorts={channel_count} | exit={code}")
            except Exception as exc:
                print(f"CHANNEL_ERROR: {slug} | {exc}")
    if not all_videos:
        print("\\nERROR: No public Shorts metadata was extracted; existing export was not replaced.")
        print("Check:", error_file)
        return 1
    videos = sorted(all_videos.values(), key=lambda x: x.get("publishedAt") or "", reverse=True)
    payload = "window.AKELA_CREATOR_CONTENT = " + json.dumps(
        {"videos": videos, "exportedAt": datetime.now(timezone.utc).isoformat()}, ensure_ascii=False, indent=2
    ) + ";\\n"
    temp = output_file.with_suffix(".js.tmp")
    temp.write_text(payload, encoding="utf-8")
    temp.replace(output_file)
    print("\\nEXPORT_COMPLETE")
    print("CHANNELS_SCANNED:", len(CHANNELS))
    print("PUBLIC_SHORTS:", len(videos))
    print("RAW_RECORDS:", raw_count)
    print("WITH_VIEWS:", sum(v.get("views") is not None for v in videos))
    print("WITH_DATES:", sum(bool(v.get("publishedAt")) for v in videos))
    print("OUTPUT:", output_file)
    print("ERROR_LOG:", error_file)
    print("\\nReplace the website repo's creator-content.js with this export, then deploy Akela Daily.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
