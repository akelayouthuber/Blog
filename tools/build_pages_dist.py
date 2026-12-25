#!/usr/bin/env python3
"""Create a clean Cloudflare Pages artifact without Git history, vault or tooling."""
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/"dist"
EXCLUDE={".git",".github","vault","dist","tools","node_modules","__pycache__"}
EXCLUDE_FILES={".gitignore","README.md","CHANNEL-CONTENT-GUIDE.md","netlify.toml"}
if DIST.exists(): shutil.rmtree(DIST)
DIST.mkdir(parents=True)
for item in ROOT.iterdir():
    if item.name in EXCLUDE or item.name in EXCLUDE_FILES or item.name.startswith("."): continue
    target=DIST/item.name
    if item.is_dir():
        shutil.copytree(item,target,ignore=shutil.ignore_patterns(".git","__pycache__","*.pyc","node_modules"))
    elif item.is_file():
        shutil.copy2(item,target)
required=["index.html","_redirects","ads.txt","app-ads.txt","ads-config.js","ads.js","ads.css","blog_posts.json","shorts_blogs_batch.json"]
missing=[x for x in required if not (DIST/x).is_file()]
if missing: raise SystemExit("Missing required Pages files: "+", ".join(missing))
print(f"Pages artifact ready: {sum(1 for p in DIST.rglob('*') if p.is_file())} files")
