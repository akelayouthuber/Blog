#!/usr/bin/env python3
"""Export public YouTube Shorts metadata for Akela Daily channel hubs.

Uses yt-dlp with --skip-download. No video/audio files are downloaded, no
cookies are used, and private/unlisted uploads are not requested.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

CHANNELS = [
    ("akelayoutuber", "https://www.youtube.com/@akelayoutuber/shorts"),
    ("akelayoutuberofficial", "https://www.youtube.com/@akelayoutuberofficial/shorts"),
    ("bhaikejugad", "https://www.youtube.com/@bhaikejugad/shorts"),
]


def pick_thumbnail(info: dict[str, Any]) -> str:
    thumbnails = info.get("thumbnails") or []
    valid = [
        item for item in thumbnails
        if isinstance(item, dict) and item.get("url")
    ] if isinstance(thumbnails, list) else []
    if valid:
        valid.sort(
            key=lambda item: (
                int(item.get("width") or 0),
                int(item.get("height") or 0),
            ),
            reverse=True,
        )
        return str(valid[0]["url"])
    return str(info.get("thumbnail") or "")


def date_text(info: dict[str, Any]) -> str:
    raw = str(info.get("release_date") or info.get("upload_date") or "").strip()
    if re.fullmatch(r"\d{8}", raw):
        return f"{raw[:4]}-{raw[4:6]}-{raw[6:8]}"
    timestamp = info.get("release_timestamp") or info.get("timestamp")
    if isinstance(timestamp, (int, float)) and timestamp > 0:
        return datetime.fromtimestamp(timestamp, timezone.utc).date().isoformat()
    return ""


def paragraphs(value: str) -> list[str]:
    value = value.replace("\r\n", "\n").replace("\r", "\n").strip()
    return [part.strip() for part in re.split(r"\n\s*\n", value) if part.strip()]


def duration_text(info: dict[str, Any]) -> str:
    seconds = info.get("duration")
    if not isinstance(seconds, (int, float)) or seconds < 0:
        return str(info.get("duration_string") or "")
    total = int(seconds)
    minutes, secs = divmod(total, 60)
    hours, minutes = divmod(minutes, 60)
    return f"{hours}:{minutes:02d}:{secs:02d}" if hours else f"{minutes}:{secs:02d}"


def to_video(info: dict[str, Any], channel_slug: str) -> dict[str, Any] | None:
    video_id = str(info.get("id") or "").strip()
    title = str(info.get("title") or "").strip()
    if not video_id or not title:
        return None

    url = f"https://www.youtube.com/shorts/{video_id}"
    prefix = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")[:48]
    description_parts = paragraphs(str(info.get("description") or ""))
    views = info.get("view_count")
    likes = info.get("like_count")
    categories = info.get("categories") or []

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
        "category": str(categories[0]) if categories else "YouTube Shorts",
        "tags": [str(tag) for tag in (info.get("tags") or [])[:30]],
        "thumbnailUrl": pick_thumbnail(info),
        "summary": description_parts[0][:360] if description_parts else (
            "Original public YouTube Short. Open the original video to watch."
        ),
        "descriptionSource": "youtube-shorts",
        "article": description_parts,
        "keyPoints": [],
        "sources": [{"label": "Original video on YouTube", "url": url}],
    }


def main() -> int:
    executable = shutil.which("yt-dlp")
    if not executable:
        print("yt-dlp is missing. Install with: python -m pip install --upgrade yt-dlp")
        return 2

    shared_download = Path.home() / "storage" / "shared" / "Download"
    output_dir = (
        shared_download / "AkelaDailyYouTubeShortsArchive"
        if shared_download.exists()
        else Path.home() / "AkelaDailyYouTubeShortsArchive"
    )
    output_dir.mkdir(parents=True, exist_ok=True)

    output_file = output_dir / "creator-content.js"
    raw_file = output_dir / "all-channel-shorts.ndjson"
    error_file = output_dir / "export-errors.log"

    if output_file.exists():
        backup = output_dir / (
            "creator-content.backup-" + datetime.now().strftime("%Y%m%d-%H%M%S") + ".js"
        )
        shutil.copy2(output_file, backup)
        print("BACKUP:", backup)

    all_videos: dict[str, dict[str, Any]] = {}
    raw_count = 0

    with raw_file.open("w", encoding="utf-8") as raw, error_file.open(
        "w", encoding="utf-8"
    ) as errors:
        for channel_slug, channel_url in CHANNELS:
            print(f"\nCHANNEL: {channel_slug}\nSOURCE: {channel_url}")
            command = [
                executable,
                "--ignore-config",
                "--ignore-errors",
                "--no-warnings",
                "--no-progress",
                "--skip-download",
                "--dump-json",
                "--yes-playlist",
                channel_url,
            ]
            try:
                process = subprocess.Popen(
                    command,
                    stdout=subprocess.PIPE,
                    stderr=errors,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    bufsize=1,
                )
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

                    raw.write(
                        json.dumps(
                            {"channelSlug": channel_slug, "metadata": info},
                            ensure_ascii=False,
                        ) + "\n"
                    )
                    raw.flush()
                    duration = info.get("duration")
                    if isinstance(duration, (int, float)) and duration > 180:
                        continue

                    video = to_video(info, channel_slug)
                    if video:
                        all_videos[str(info["id"])] = video
                        channel_count += 1
                        print(
                            f"SHORT {channel_count}: {video['title'][:90]}",
                            flush=True,
                        )

                result = process.wait()
                print(
                    f"CHANNEL_COMPLETE: {channel_slug} | "
                    f"shorts={channel_count} | exit={result}"
                )
            except Exception as error:
                print(f"CHANNEL_ERROR: {channel_slug} | {error}")

    if not all_videos:
        print("\nERROR: No public Shorts metadata was extracted; existing export was not replaced.")
        print("Check:", error_file)
        return 1

    videos = sorted(
        all_videos.values(),
        key=lambda item: item.get("publishedAt") or "",
        reverse=True,
    )
    payload = "window.AKELA_CREATOR_CONTENT = " + json.dumps(
        {
            "videos": videos,
            "exportedAt": datetime.now(timezone.utc).isoformat(),
        },
        ensure_ascii=False,
        indent=2,
    ) + ";\n"

    temporary = output_file.with_suffix(".js.tmp")
    temporary.write_text(payload, encoding="utf-8")
    temporary.replace(output_file)

    print("\nEXPORT_COMPLETE")
    print("CHANNELS_SCANNED:", len(CHANNELS))
    print("PUBLIC_SHORTS:", len(videos))
    print("RAW_RECORDS:", raw_count)
    print("WITH_VIEWS:", sum(item.get("views") is not None for item in videos))
    print("WITH_DATES:", sum(bool(item.get("publishedAt")) for item in videos))
    print("OUTPUT:", output_file)
    print("ERROR_LOG:", error_file)
    print("\nReview this export, then replace creator-content.js in the site repository and deploy.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
