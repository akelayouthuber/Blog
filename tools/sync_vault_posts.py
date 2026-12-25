#!/usr/bin/env python3
"""Idempotently import validated Akela Cloud Vault queue entries into Akela Daily.
The 175-entry Shorts manifest is read-only and hash-guarded.
"""
from __future__ import annotations
import argparse, hashlib, html, json, os, re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
CHANNELS = {
    "akelayoutuber_bike": ("bikes-auto", "Akela Bike"),
    "akelayoutuber_tech": ("akelayoutubertech", "Akela Tech"),
    "bhaikejugad": ("bhaikejugad", "Bhai Ke Jugad"),
    "bhaikahisab": ("bhaikahisab", "Bhai Ka Hisab"),
    "unsolvedcasemistry": ("unsolvedcasemistry", "Unsolved Case Mistry"),
}
def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()
def safe_slug(title: str, identity: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", (title or "daily-note").lower()).strip("-")[:58].strip("-") or "daily-note"
    return f"{base}-{hashlib.sha256(identity.encode()).hexdigest()[:8]}"
def markdown_html(markdown: str) -> str:
    out, para, in_list = [], [], False
    def flush():
        nonlocal para
        if para:
            out.append("<p>" + html.escape(" ".join(para)) + "</p>")
            para = []
    for raw in (markdown or "").splitlines():
        line = raw.strip()
        if not line:
            flush()
            if in_list: out.append("</ul>"); in_list = False
        elif line.startswith("#"):
            flush()
            if in_list: out.append("</ul>"); in_list = False
            level = min(3, len(line) - len(line.lstrip("#")))
            out.append(f"<h{level+1}>" + html.escape(line[level:].strip()) + f"</h{level+1}>")
        elif line.startswith(("- ", "* ")):
            flush()
            if not in_list: out.append("<ul>"); in_list = True
            out.append("<li>" + html.escape(line[2:]) + "</li>")
        else:
            if in_list: out.append("</ul>"); in_list = False
            para.append(line)
    flush()
    if in_list: out.append("</ul>")
    return "\n".join(out)
def make_page(post: dict) -> str:
    title, summary = html.escape(post["title"]), html.escape(post["summary"])
    body = markdown_html(post["body_md"])
    canonical = html.escape(post["url"], quote=True)
    channel = html.escape(post["channel_name"])
    date = html.escape(post["date"])
    video = post.get("video_url", "")
    video_html = ""
    if re.fullmatch(r"https://www\.youtube\.com/(?:watch\?v=|shorts/)[A-Za-z0-9_-]{11}", video or "") or re.fullmatch(r"https://youtu\.be/[A-Za-z0-9_-]{11}", video or ""):
        video_html = f'<a class="watch" href="{html.escape(video, quote=True)}" target="_blank" rel="noopener noreferrer">▶ Watch Video on YouTube</a>'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} | Akela Daily</title><meta name="description" content="{summary[:155]}"><link rel="canonical" href="{canonical}">
<meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{summary}">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/creator-pages.css"><link rel="stylesheet" href="/site-enhancements.css"><link rel="stylesheet" href="/ads.css">
<style>.vault-post{{width:min(850px,calc(100% - 36px));margin:48px auto 80px}}.vault-post h1{{font:600 clamp(36px,6vw,64px)/1.05 Fraunces,Georgia,serif;color:#172d23}}.vault-meta{{color:#8b6a53;font:800 10px 'DM Sans',sans-serif;letter-spacing:1.3px}}.vault-summary{{padding:20px;border-left:4px solid #c58b62;background:#eef1e8;border-radius:0 14px 14px 0;line-height:1.8}}.vault-body{{margin:32px 0;color:#45584d;line-height:1.9}}.vault-body h2,.vault-body h3{{color:#203b2c}}.watch{{display:inline-flex;margin:20px 0;padding:14px 20px;border-radius:999px;background:#d71920;color:white;text-decoration:none;font-weight:800}}.vault-footer{{margin-top:40px}}</style></head>
<body><header class="site-header"><a class="brand" href="/"><span class="brand-symbol">a<span>.</span></span><span class="brand-wordmark"><strong>AKELA DAILY</strong><small>SOCHO. SAMJHO. AAGE BADHO.</small></span></a><nav id="mainNav"><a href="/">Home</a><a href="/shorts/">Shorts</a><a href="/channels/">Channels</a><a href="/loan-story/">Loan Story</a><a href="/books/">Books</a></nav></header>
<main><article class="vault-post"><a href="/channels/">← {channel}</a><p class="vault-meta">AKELA DAILY · {channel.upper()} · {date}</p><h1>{title}</h1><p class="vault-summary">{summary}</p>
<div class="vault-body">{body}</div>{video_html}
<div class="vault-footer"><a href="/loan-story/">Loan Story ↗</a> · <a href="/shorts/">Shorts library ↗</a> · <a href="/books/">Books ↗</a></div></article></main>
<footer class="site-footer"><div class="footer-main wrap"><a href="/">AKELA DAILY</a><div class="footer-nav"><a href="/shorts/">Shorts</a><a href="/loan-story/">Loan Story</a><a href="/books/">Books</a><a href="/privacy-policy/">Privacy</a><a href="/terms/">Terms</a><a href="/disclaimer/">Disclaimer</a><a href="/about/">About</a><a href="/contact/">Contact</a></div></div></footer>
<script src="/ads-config.js"></script><script src="/ads.js" defer></script><script src="/site-enhancements.js" defer></script></body></html>'''
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--queue", required=True)
    args = ap.parse_args()
    queue = Path(args.queue)
    if not queue.is_file(): raise SystemExit(f"Queue file missing: {queue}")
    shorts = ROOT / "shorts_blogs_batch.json"
    shorts_before = digest(shorts) if shorts.exists() else None
    posts_file = ROOT / "blog_posts.json"
    existing = json.loads(posts_file.read_text("utf-8")) if posts_file.exists() else []
    if not isinstance(existing, list): raise SystemExit("blog_posts.json must be a JSON array")
    bundle_ids = {str(p.get("bundle_id", "")) for p in existing}
    route_keys = {(p.get("channel"), p.get("slug")) for p in existing}
    seen_queue = set()
    added, skipped = [], []
    for number, raw in enumerate(queue.read_text("utf-8-sig").splitlines(), 1):
        if not raw.strip(): continue
        try: item = json.loads(raw)
        except Exception: skipped.append({"line": number, "reason": "invalid_json"}); continue
        channel_key = str(item.get("channel", "")).strip()
        if channel_key not in CHANNELS: skipped.append({"line": number, "reason": "unknown_channel"}); continue
        channel, channel_name = CHANNELS[channel_key]
        if item.get("channel_slug") and item["channel_slug"] != channel:
            skipped.append({"line": number, "reason": "channel_slug_mismatch"}); continue
        bundle = str(item.get("bundle_id", "")).strip()
        title = str(item.get("title", "")).strip()
        summary = str(item.get("summary", "")).strip()
        body = str(item.get("body_md", "")).strip()
        identity = bundle or hashlib.sha256((channel_key + title + body).encode()).hexdigest()[:16]
        lowered = (title + " " + summary + " " + body).lower()
        if not title or not summary or len(re.sub(r"\W", "", body)) < 30 or any(x in lowered for x in ("self test", "test body", "channel lock verification")):
            skipped.append({"line": number, "reason": "test_or_insufficient_editorial_content"}); continue
        if identity in bundle_ids or identity in seen_queue:
            skipped.append({"line": number, "reason": "duplicate_bundle"}); continue
        seen_queue.add(identity)
        supplied_url = str(item.get("blog_url", "")).strip()
        slug = ""
        if supplied_url:
            parsed = urlparse(supplied_url)
            match = re.fullmatch(r"/p/([^/]+)/([^/]+)/?", parsed.path)
            if match and match.group(1) == channel: slug = match.group(2)
            elif parsed.path: skipped.append({"line": number, "reason": "cross_channel_or_invalid_blog_url"}); continue
        slug = slug or safe_slug(title, identity)
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,79}", slug):
            skipped.append({"line": number, "reason": "unsafe_slug"}); continue
        key = (channel, slug)
        if key in route_keys or (ROOT / "p" / channel / slug / "index.html").exists():
            skipped.append({"line": number, "reason": "route_already_exists"}); continue
        date = str(item.get("date") or datetime.now(timezone.utc).date().isoformat())[:10]
        video_url = str(item.get("video_url") or "").strip()
        video_id = str(item.get("video_id") or "").strip()
        if video_id and re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
            video_url = "https://www.youtube.com/shorts/" + video_id
        if not re.fullmatch(r"https://www\.youtube\.com/(?:watch\?v=|shorts/)[A-Za-z0-9_-]{11}", video_url) and not re.fullmatch(r"https://youtu\.be/[A-Za-z0-9_-]{11}", video_url):
            video_url = ""
        post = {"post_type":"blog","bundle_id":identity,"date":date,"channel":channel,"channel_name":channel_name,"slug":slug,"title":title,"summary":summary,"body_md":body,"video_url":video_url,"url":f"https://akela-daily.pages.dev/p/{channel}/{slug}/","footer":str(item.get("footer") or channel_name)}
        target = ROOT / "p" / channel / slug / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(make_page(post), encoding="utf-8")
        added.append(post); bundle_ids.add(identity); route_keys.add(key)
    if added:
        merged = existing + added
        merged.sort(key=lambda p: (str(p.get("date", "")), str(p.get("bundle_id", ""))), reverse=True)
        posts_file.write_text(json.dumps(merged, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        sitemap_path = ROOT / "sitemap.xml"
        if sitemap_path.exists():
            sitemap = sitemap_path.read_text("utf-8")
            for post in added:
                loc = "<url><loc>" + html.escape(post["url"]) + "</loc></url>"
                if post["url"] not in sitemap:
                    sitemap = sitemap.replace("</urlset>", "  " + loc + "\\n</urlset>")
            sitemap_path.write_text(sitemap, encoding="utf-8")
    pub = os.getenv("ADSENSE_PUB_ID", "").strip()
    if pub and not re.fullmatch(r"pub-\\d{16}", pub): raise SystemExit("ADSENSE_PUB_ID must look like pub- followed by 16 digits")
    admob_pub = os.getenv("ADMOB_PUB_ID", "").strip()
    if admob_pub and not re.fullmatch(r"pub-\\d{16}", admob_pub): raise SystemExit("ADMOB_PUB_ID must look like pub- followed by 16 digits")
    slots = {k: os.getenv(v, "").strip() for k, v in {
        "top":"ADSENSE_SLOT_TOP","article":"ADSENSE_SLOT_ARTICLE","finance":"ADSENSE_SLOT_FINANCE","feed":"ADSENSE_SLOT_FEED"
    }.items()}
    config = {"publisherId": pub, "slots": slots, "autoAds": os.getenv("ADSENSE_AUTO_ADS_ENABLED","false").lower()=="true"}
    (ROOT / "ads-config.js").write_text("window.AKELA_ADS_CONFIG = " + json.dumps(config) + ";\\n", encoding="utf-8")
    ads_text = f"google.com, {pub}, DIRECT, f08c47fec0942fa0\\n" if pub else "# ads.txt placeholder — add a verified AdSense publisher ID before serving ads.\\n# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\\n"
    app_ads_text = f"google.com, {admob_pub}, DIRECT, f08c47fec0942fa0\\n" if admob_pub else "# app-ads.txt placeholder — add a verified AdMob publisher ID only when an Android app is published.\\n# google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0\\n"
    (ROOT / "ads.txt").write_text(ads_text, encoding="utf-8")
    (ROOT / "app-ads.txt").write_text(app_ads_text, encoding="utf-8")
    if shorts.exists() and digest(shorts) != shorts_before: raise SystemExit("SAFETY FAILURE: Shorts manifest changed during sync")
    print(json.dumps({"added":len(added),"skipped":skipped,"shorts_manifest_sha256":shorts_before,"shorts_untouched":True},ensure_ascii=False))
    output = os.getenv("GITHUB_OUTPUT")
    if output:
        with open(output, "a", encoding="utf-8") as f: f.write(f"changed={'true' if added else 'false'}\n")
if __name__ == "__main__": main()
