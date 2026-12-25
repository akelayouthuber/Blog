# Akela Daily

**Tagline:** Socho. Samjho. Aage Badho.

A Hindi-first editorial publication for curious readers across generations.

## Website

This repository contains the first static website release:
- Responsive editorial homepage
- Five editorial sections: Tech & AI, Bikes & Auto, Unsolved Files, Jugaad Lab, Money Matters
- Category filters and sample story reader
- Video-library placeholder
- Mobile navigation and responsive layouts

## Run locally

Open `index.html` in a browser, or serve this folder with any static HTTP server.

## Important launch status

This is a frontend foundation, not a fully automated publishing platform yet.
- Story cards in `app.js` are clearly labelled sample/editorial previews, not current news.
- No CMS, database, publishing API, scheduled agent, newsletter provider, analytics, or hosting deployment is connected.
- Video embeds and social profile links are placeholders until the owner supplies verified URLs.
- Do not place API keys, tokens, passwords, or other secrets in this public repository.

## Editorial standards

- Link primary sources and show publication/update dates for reported claims.
- Separate verified facts, attributed claims, analysis, and unresolved questions.
- Do not invent sources, quotes, events, or media.
- Protect victims and private individuals; do not publish unsupported accusations.
- Finance content is general education, not individualized financial advice; date-check rates, rules, and product terms.
- DIY content must not encourage unsafe work on gas, mains electricity, vehicle brakes, structural systems, or other hazardous equipment.

## Next implementation milestones

1. Confirm hosting target and connect this repository.
2. Build a secure publishing API with authentication and server-side secrets.
3. Add an editorial content schema, source records, drafts, and review status.
4. Connect the Termux agent with offline queue, retry, duplicate detection, backups, audit log, and a kill switch.
5. Add verified video/social URLs and optional newsletter integration.
6. Add accessibility, performance, link, and content-quality checks before launch.

## Separation

Akela Daily is an independent project. It must not modify or merge with the separate Loan Story website.


## Advertising inventory
The homepage contains two clearly labelled responsive ad placeholders (a leaderboard placement and an in-feed placement). These are layout reservations only; no ad network is loaded and no revenue is generated yet. Replace them with approved ad-network code only after publisher approval and policy review. Do not place ads where they imitate navigation, article controls, or enquiry submit buttons.


## Connected site: Loan Story
Akela Daily links to the separate Loan Story site for visitors who want personal loan/insurance guidance. The two sites remain independently branded and independently operated; Loan Story owns and processes its own enquiries. Cross-links do not imply lender affiliation or loan approval.

## Advertising placements
The homepage reserves clearly labelled responsive ad inventory. These are placeholders only; no ad network script, publisher account, or revenue tracking is connected yet. Keep ad units visually separate from navigation, editorial controls, video controls, and enquiry buttons.


## Creator ecosystem pages
- `channels/index.html`: channel directory
- `channels/youtube.html`, `channels/instagram.html`, `channels/facebook.html`: platform-specific channel information
- `videos/index.html`: latest uploads and most-viewed library
- `videos/watch.html?slug=...`: full video article/post template
- `book.html`: book information and order call-to-action
- `about.html`: founder's note, purpose and editorial principles

## Owner-managed profile and content configuration
Edit `site-config.js` to add the verified YouTube, Instagram and Facebook profile URLs and the actual book order URL. Add each real video to `creator-content.js` with its video URL, title, published date, views, thumbnail, article details and sources. Empty/unknown links remain disabled rather than pointing visitors to guessed accounts or stores.


## Current verified integration boundaries (25 Dec 2026)
- The Akela Daily frontend files and page templates are in this repository's `main` branch.
- Cloudflare D1 database `akela-daily-blog-data` exists with `posts`, `site_settings`, and `videos` tables. At the last inspection it had no published posts or video records; only basic site settings were present.
- The deployed Worker named `akela-daily-blog` currently returns a small placeholder response. It is not yet the publishing API or the central control dashboard.
- The existing Akela Central Manager has a scheduled Worker, but this website's content queue and Loan Story banking-news queue have not been connected to it.
- Public publishing must use the owner's required preview/approval workflow. The site pages and ad inventory are not proof of live deployment, ad-network approval, or revenue.


## Private vault autopost sync
The GitHub Actions workflow `.github/workflows/vault-autopost-sync.yml` reads `akela-patch-v41/blog_publish_queue.jsonl` from the private `akelayouthuber/akela-cloud-vault` repository at 09:15 Asia/Kolkata and on manual dispatch.
- Create a fine-grained GitHub token with **read-only Contents access** to the private vault and save it as the website repository Actions secret `VAULT_SYNC_TOKEN`.
- Save a Cloudflare API token with **Cloudflare Pages: Edit** permission as `CLOUDFLARE_API_TOKEN`; set repository Actions variable `CLOUDFLARE_ACCOUNT_ID`.
- The sync is append-only and idempotent by bundle ID and route. It rejects placeholder/self-test records, never writes `shorts_blogs_batch.json`, and checks its SHA-256 before/after. Existing 175 Shorts remain unchanged.
- Generated article pages are stored under `p/<channel>/<slug>/index.html`, indexed in `blog_posts.json`, and rendered into the home and matching channel feeds.

## AdSense / AdMob configuration
Set repository Actions variables (public configuration only):
- `ADSENSE_PUB_ID`: your verified AdSense `pub-1234567890123456` publisher ID.
- `ADMOB_PUB_ID`: your verified AdMob publisher ID for `app-ads.txt` (configure only if you publish an Android app).
- `ADSENSE_SLOT_TOP`, `ADSENSE_SLOT_ARTICLE`, `ADSENSE_SLOT_FINANCE`, `ADSENSE_SLOT_FEED`: numeric AdSense ad-unit IDs created in your publisher account.
- `ADSENSE_AUTO_ADS_ENABLED`: set to `true` only after enabling and reviewing Auto ads in AdSense.

The publisher script and ad slots remain disabled until valid publisher and ad-unit IDs are configured. `ads.txt` and `app-ads.txt` are generated from the publisher ID when configured. AdMob app-ads verification is relevant only if a separate Android app is published; this website does not become an AdMob app by hosting `app-ads.txt`.
Google-controlled Auto ads anchor units provide their own close control; the website does not imitate or overlay that control. Ad placement and RPM are not guaranteed, and approval depends on original content, site navigation, policy compliance and Google's review.

Before applying for AdSense, add a verified editorial contact email to the Contact page and review the privacy notice against the actual analytics, cookies, consent and advertising services enabled on the site.
