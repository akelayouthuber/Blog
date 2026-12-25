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
