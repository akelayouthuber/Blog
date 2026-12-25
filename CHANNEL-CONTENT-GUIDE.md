# Akela Daily — Channel content guide

## Channel page structure
Each channel has a page under `channels/<slug>.html`. Shared definitions live in `channels/channel-data.js`:
- `purpose` and `thought` define that channel's subject-specific editorial direction.
- `pillars` list the topics that belong on that channel.
- `posts` contains the website's daily editorial notes. Add new items at the beginning of the array; use a real publication date and the full post body.
- `creator-content.js` stores Shorts with a `channelSlug`. The hub automatically shows latest videos, most-viewed videos and the complete archive.

## Public YouTube Shorts import
Run `tools/export_all_channel_shorts.py` in Termux after installing yt-dlp:
```sh
python -m pip install --upgrade yt-dlp
python tools/export_all_channel_shorts.py
```

The exporter reads public Shorts metadata only and does not download video/audio or access private/unlisted uploads. It creates a backup before replacing its output. Copy the generated `creator-content.js` into the site repository root, review the records, then publish the site. Do not add guessed view counts or dates.

## Instagram
Instagram handles are linked to their individual channel hubs. Public Reels/post metadata is not automatically imported by this static site. Add verified posts to that channel's `posts` array or introduce an approved official API integration; do not scrape private content or invent upload records.

## Daily publishing
A new daily website post is an object inside the matching channel's `posts` array:
```js
{
  date: "YYYY-MM-DD",
  type: "Akela Daily · Daily Note",
  title: "Post title",
  summary: "Short introduction",
  body: ["Paragraph one", "Paragraph two"],
  tags: ["Topic one", "Topic two"]
}
```
These are website posts. They must not be presented as Instagram or YouTube uploads unless separately published there.
