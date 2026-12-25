# Akela Daily — Channel hubs and content archive

## Distinct pages and themes
- `channels/akelayoutuber.html`: editorial / independent thinking.
- `channels/akelayoutuberofficial.html`: YouTube Shorts studio.
- `channels/akelayoutubertech.html`: technology / AI / digital tools.
- `channels/bhaikejugad.html`: practical workshop / tested tips.
- `channels/bhaikahisab.html`: banking, money and personal-finance education.
- `channels/unsolvedcasemistry.html`: evidence-led case archive.
- `channels/bikes-auto.html`: automotive editorial topic hub (not a separate social account).

The theme rules are in `channels/channel-hub.css`; page content lives in `channels/channel-data.js`.

## Daily website posts
Each channel has a `posts` list in `channels/channel-data.js`. Starter posts are labelled `EDITORIAL STARTER · WEBSITE DRAFT`; they are not claims of actual social uploads. Replace or add them only when a post is ready to publish.

## Public YouTube Shorts archive
Run in Termux:
```sh
python -m pip install --upgrade yt-dlp
python tools/export_all_channel_shorts.py
```

The exporter reads public Shorts metadata from the three configured YouTube Shorts tabs with `--skip-download`. It does not download video/audio or access private/unlisted uploads. It makes a backup and exports titles, dates, descriptions, thumbnails, source links and available view/like counts to `creator-content.js`.

Copy the generated `creator-content.js` into the repository root after reviewing it. The hub uses `channelSlug` to place Shorts on the correct page. To include a motorcycle Short in the Bikes & Auto hub, add `topicSlug: "bikesauto"` after reviewing that Short. Do not guess counts, dates or topics.

## Instagram
Instagram profiles link directly from their channel hub. Public Reels/posts are not automatically imported into this static site yet. Add verified post records to the relevant channel's `posts` data or use an approved official API integration. Do not present a website editorial note as an Instagram upload unless it was separately published there.
