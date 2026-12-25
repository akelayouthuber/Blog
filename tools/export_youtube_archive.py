#!/usr/bin/env python3
"""Export public YouTube Shorts metadata for the Akela Daily Shorts archive.

Metadata only: this script uses yt-dlp with --skip-download and never downloads
video/audio files. It does not use cookies, account credentials or private APIs.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CHANNEL_URL = "https://www.youtube.com/@akelayoutuberofficial/shorts"


def first_thumbnail(info: dict[str, Any]) -> str:
    thumbnails = info.get("thumbnails") or []
    if isinstance(thumbnails, list):
        candidates = [item for item in thumbnails if isinstance(item, dict) and item.get("url")]
        if candidates:
            candidates.sort(
                key=lambda item: (
                    int(item.get("width") or 0),
                    int(item.get("height") or 0),
                    int(item.get("preference") or 0),
                ),
                reverse=True,
            )
            return str(candidates[0]["url"])
    return str(info.get("thumbnail") or "")


def published_date(info: dict[str, Any]) -> str:
    raw = str(info.get("release_date") or info.get("upload_date") or "").strip()
    if re.fullmatch(r"\d{8}", raw):
        return f"{raw[:4]}-{raw[4:6]}-{raw[6:8]}"
    timestamp = info.get("release_timestamp") or info.get("timestamp")
    if isinstance(timestamp, (int, float)) and timestamp > 0:
        return datetime.fromtimestamp(timestamp, timezone.utc).date().isoformat()
    return ""


def duration_text(info: dict[str, Any]) -> str:
    text = str(info.get("duration_string") or "").strip()
    if text:
        return text
    seconds = info.get("duration")
    if not isinstance(seconds, (int, float)) or seconds < 0:
        return ""
    total = int(seconds)
    hours, remainder = divmod(total, 3600)
    minutes, secs = divmod(remainder, 60)
    return f"{hours}:{minutes:02d}:{secs:02d}" if hours else f"{minutes}:{secs:02d}"


def description_paragraphs(description: str) -> list[str]:
    description = description.replace("\r\n", "\n").replace("\r", "\n").strip()
    if not description:
        return []
    return [part.strip() for part in re.split(r"\n\s*\n", description) if part.strip()]


def to_video(info: dict[str, Any]) -> dict[str, Any] | None:
    video_id = str(info.get("id") or "").strip()
    title = str(info.get("title") or "").strip()
    if not video_id or not title:
        return None

    url = f"https://www.youtube.com/shorts/{video_id}"

    # The ID suffix makes each slug unique, including Hindi-only titles.
    prefix = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:48]
    slug = f"{prefix or 'video'}-{video_id}"

    description = str(info.get("description") or "").strip()
    paragraphs = description_paragraphs(description)
    summary = paragraphs[0][:360] if paragraphs else (
        "Original public YouTube Short. Open it on the channel to watch."
    )
    categories = info.get("categories") or []
    category = str(categories[0]) if categories else "YouTube archive"

    views = info.get("view_count")
    likes = info.get("like_count")
    return {
        "slug": slug,
        "title": title,
        "platform": "youtube-shorts",
        "isShort": True,
        "channel": str(info.get("channel") or info.get("uploader") or "Akela YouTuber Official"),
        "videoUrl": url,
        "publishedAt": published_date(info),
        "views": int(views) if isinstance(views, (int, float)) and views >= 0 else None,
        "likes": int(likes) if isinstance(likes, (int, float)) and likes >= 0 else None,
        "duration": duration_text(info),
        "category": category,
        "tags": [str(tag) for tag in (info.get("tags") or [])[:30]],
        "thumbnailUrl": first_thumbnail(info),
        "summary": summary,
        "descriptionSource": "youtube-shorts",
        "article": paragraphs,
        "keyPoints": [],
        "sources": [{"label": "Original video on YouTube", "url": url}],
    }


def main() -> int:
    executable = shutil.which("yt-dlp")
    if not executable:
        print("yt-dlp is not installed.")
        print("Run: python -m pip install --upgrade yt-dlp")
        return 2

    shared_download = Path.home() / "storage" / "shared" / "Download"
    output_dir = (
        shared_download / "AkelaDailyYouTubeShortsArchive"
        if shared_download.exists()
        else Path.home() / "AkelaDailyYouTubeShortsArchive"
    )
    output_dir.mkdir(parents=True, exist_ok=True)

    output_file = output_dir / "creator-content.js"
    raw_file = output_dir / "youtube-shorts-metadata.ndjson"
    error_file = output_dir / "yt-dlp-shorts-errors.log"
    backup_file = output_dir / (
        "creator-content.shorts-backup-" + datetime.now().strftime("%Y%m%d-%H%M%S") + ".js"
    )
    if output_file.exists():
        shutil.copy2(output_file, backup_file)
        print(f"BACKUP: {backup_file}")

    command = [
        executable,
        "--ignore-config",
        "--ignore-errors",
        "--no-warnings",
        "--no-progress",
        "--skip-download",
        "--dump-json",
        "--yes-playlist",
        CHANNEL_URL,
    ]

    videos_by_id: dict[str, dict[str, Any]] = {}
    raw_count = 0
    print("SOURCE:", CHANNEL_URL)
    print("MODE: metadata only; no video/audio download")
    print("Starting public Shorts-tab metadata scan...")

    try:
        with raw_file.open("w", encoding="utf-8") as raw_out, error_file.open(
            "w", encoding="utf-8"
        ) as err_out:
            process = subprocess.Popen(
                command,
                stdout=subprocess.PIPE,
                stderr=err_out,
                text=True,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
            )
            assert process.stdout is not None
            for line in process.stdout:
                line = line.strip()
                if not line:
                    continue
                try:
                    info = json.loads(line)
                except json.JSONDecodeError:
                    continue
                raw_out.write(json.dumps(info, ensure_ascii=False) + "\n")
                raw_count += 1
                duration_seconds = info.get("duration")
                if isinstance(duration_seconds, (int, float)) and duration_seconds > 180:
                    continue  # Exclude anything outside the Shorts duration limit.
                video = to_video(info)
                if video:
                    videos_by_id[str(info.get("id"))] = video
                    print(
                        f"METADATA_READ: {len(videos_by_id)} | "
                        f"{video['title'][:90]}",
                        flush=True,
                    )
            return_code = process.wait()
    except KeyboardInterrupt:
        print("\nInterrupted. No partial export will replace the target file.")
        return 130

    videos = list(videos_by_id.values())
    if not videos:
        print("ERROR: No public Shorts metadata was extracted.")
        print(f"Check log: {error_file}")
        return return_code or 1

    payload = "window.AKELA_CREATOR_CONTENT = " + json.dumps(
        {"videos": videos}, ensure_ascii=False, indent=2
    ) + ";\n"
    temporary = output_file.with_suffix(".js.tmp")
    temporary.write_text(payload, encoding="utf-8")
    temporary.replace(output_file)

    with_views = sum(1 for item in videos if item.get("views") is not None)
    with_dates = sum(1 for item in videos if item.get("publishedAt"))
    with_descriptions = sum(1 for item in videos if item.get("article"))
    print("\nEXPORT_COMPLETE")
    print("SHORT_RECORDS:", len(videos))
    print("RAW_SHORT_METADATA_RECORDS:", raw_count)
    print("WITH_VIEW_COUNTS:", with_views)
    print("WITH_UPLOAD_DATES:", with_dates)
    print("WITH_DESCRIPTIONS:", with_descriptions)
    print("CREATOR_CONTENT_FILE:", output_file)
    print("RAW_METADATA_FILE:", raw_file)
    print("ERROR_LOG:", error_file)
    print("\nUpload creator-content.js here so it can be merged into the Akela Daily Shorts archive.")
    if return_code:
        print("NOTE: yt-dlp reported some extraction errors; successful public records were still exported.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
