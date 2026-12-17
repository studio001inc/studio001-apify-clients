# Studio 001: Apify Clients, MCP Configs, Clay, n8n & AI Skills

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001?fpr=fp2m8h)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-12%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)
[![Tutorials](https://img.shields.io/badge/Tutorials-5%20SEO%20Guides-111827)](./docs/tutorials/google-hotels-rate-parity-n8n.md)

Production-ready external distribution hub & starter kit for **Studio 001's Zero-Browser Pay-Per-Event Apify APIs** (`Verified Developer`), including ready-to-copy **Claude Desktop & Cursor MCP configs** (the `https://mcp.apify.com?tools=actors,docs,tasks` hub plus one `mcp.apify.com` server per Actor), **12 importable n8n workflow templates** (verified via [`scripts/validate_n8n_templates.py`](./scripts/validate_n8n_templates.py)), **Clay B2B HTTP & GTM enrichment recipes**, **Python pipelines**, **5 publish-ready technical tutorials**, [`llms.txt`](./llms.txt), and a **Claude / OpenAI / Codex Skill (`SKILL.md`)**.

Every Studio 001 Actor replaces bloated `2,048–4,096 MB` Playwright containers with direct RPC/HTTP JSON transport (`128–256 MB` RAM default; `1,024 MB` only for Whisper audio reels), **$0.00005** run initialization, **`$0` charges on failed/empty/unavailable targets**, and hard `maxTotalChargeUsd` spending caps.

> **`#4` Email Validator & B2B Email Finder (2026-12-16):** checks syntax, disposable domains and DoH `MX/SPF/DMARC`, and those results cost `$0`. Apify blocks outbound port 25 and Studio 001 runs no SMTP relay, so it checks mailboxes only when you pass your own `smtpRelayUrl`; relay-confirmed results cost `$0.00075` Free/Bronze → `$0.00049` Gold+ (`$0.49–$0.75/1K`).
>
> **One-URL Umbrella MCP Server & Honest Live Comparison:** Pin every public Studio 001 Actor into Claude, Cursor, VS Code, Windsurf, or Gemini CLI with a single URL via **[`studio001inc/studio001-agent-tools`](https://github.com/studio001inc/studio001-agent-tools)**, and inspect live price/user/rating comparisons (including where competitors are cheaper or more established) at **[studio001.dev](https://studio001.dev/)**.

---

## Why Studio 001 Zero-Browser Actors?

- **MCP & Synchronous Run API**: Every Actor appears as the tool `studio001--<slug>` at `https://mcp.apify.com?tools=studio001/<slug>`, and one HTTP call to `run-sync-get-dataset-items` with an `Authorization: Bearer` header runs it and returns its dataset items.
- **$0.00005 Start Fee + $0 on Failed Targets**: Unavailable videos, private Reels, invalid emails, member-only Naver posts, blocked domains, or missing AI engines never trigger item billing.
- **Hard Spend Guards (`maxTotalChargeUsd`)**: Cap every cron, AI agent MCP call, Clay waterfall, or n8n workflow to the cent.
- **Polite & Compliant**: Fails fast on CAPTCHA/Turnstile/login walls without credential pools or bypassing protections.

---

## MCP Servers & Synchronous Run API

Each Actor below starts a normal Apify run on your own Apify token. AI agents reach it through Apify's hosted MCP server, and your code reaches it with one HTTP call.

| # | Slug | MCP Server URL | MCP Tool Name |
|---:|---|---|---|
| 1 | `google-hotels-multi-ota-monitor` | `https://mcp.apify.com?tools=studio001/google-hotels-multi-ota-monitor` | `studio001--google-hotels-multi-ota-monitor` |
| 2 | `youtube-transcript-chapters-pro-api` | `https://mcp.apify.com?tools=studio001/youtube-transcript-chapters-pro-api` | `studio001--youtube-transcript-chapters-pro-api` |
| 3 | `instagram-reels-ai-transcript-hook-extractor` | `https://mcp.apify.com?tools=studio001/instagram-reels-ai-transcript-hook-extractor` | `studio001--instagram-reels-ai-transcript-hook-extractor` |
| 4 | `b2b-email-finder-smtp-mx-verifier` | `https://mcp.apify.com?tools=studio001/b2b-email-finder-smtp-mx-verifier` | `studio001--b2b-email-finder-smtp-mx-verifier` |
| 5 | `google-ads-transparency-direct-rpc` | `https://mcp.apify.com?tools=studio001/google-ads-transparency-direct-rpc` | `studio001--google-ads-transparency-direct-rpc` |
| 6 | `naver-blog-cafe-pro-scraper` | `https://mcp.apify.com?tools=studio001/naver-blog-cafe-pro-scraper` | `studio001--naver-blog-cafe-pro-scraper` |
| 7 | `oliveyoung-global-kr-beauty-api` | `https://mcp.apify.com?tools=studio001/oliveyoung-global-kr-beauty-api` | `studio001--oliveyoung-global-kr-beauty-api` |
| 8 | `coupang-search-detail-pro-api` | `https://mcp.apify.com?tools=studio001/coupang-search-detail-pro-api` | `studio001--coupang-search-detail-pro-api` |
| 9 | `ats-jobs-direct-api` | `https://mcp.apify.com?tools=studio001/ats-jobs-direct-api` | `studio001--ats-jobs-direct-api` |
| 10 | `youtube-channel-search-pro-api` | `https://mcp.apify.com?tools=studio001/youtube-channel-search-pro-api` | `studio001--youtube-channel-search-pro-api` |
| 11 | `similarweb-traffic-channel-intel-api` | `https://mcp.apify.com?tools=studio001/similarweb-traffic-channel-intel-api` | `studio001--similarweb-traffic-channel-intel-api` |
| 12 | `ai-search-aeo-brand-monitor` | `https://mcp.apify.com?tools=studio001/ai-search-aeo-brand-monitor` | `studio001--ai-search-aeo-brand-monitor` |
| 13 | `tiktok-shop-products-sellers-api` | `https://mcp.apify.com?tools=studio001/tiktok-shop-products-sellers-api` | `studio001--tiktok-shop-products-sellers-api` |

`run-sync-get-dataset-items` starts a run, waits for it to finish (up to 300 seconds) and returns the run's dataset items in the same response. Use the asynchronous `/runs` endpoint for longer jobs.

```bash
curl -X POST "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"emailsToVerify": ["security@stripe.com"], "maxTotalChargeUsd": 0.05}'

# The same call from Python, standard library only:
python python/run_sync_demo.py --actor email --email "security@stripe.com"
```

---

## 13-Actor Benchmark & PPE Pricing Catalog (`$0.00005` Start Fee)

| # | Actor & Store Link | Rollout Status | Category | RAM | Start Fee | Per-Item (Free / Bronze) | Gold Tier | Key Differentiator |
|---:|---|---|---|---|---:|---:|---:|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) | **Live** | Travel / AI | `256 MB` | `$0.00005` | `$0.003` (`+$0.0015` OTA) | `$0.002` (`+$0.001`) | Direct `AtySUc` RPC + Booking/Expedia/Agoda/Official matrix |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api?fpr=fp2m8h) | **Live** | Videos / AI | `256 MB` | `$0.00005` | `$0.002` (`$2.00/1K`) | `$0.0012` (`$1.20/1K`) | 4-tier Innertube fallback + RAG `chapterMarkdown`, `srt`, `vtt` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) | **Live** | Social / AI | `1,024 MB` | `$0.00005` | `$0.005` (`$5.00/1K`, `+$0.003`/min after 61 s) | `$0.0038` (`$3.80/1K`, `+$0.003`/min after 61 s) | Audio-only DASH (`~190 KB`) + `openingHook3s` + local/Groq Whisper |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) | **Live** | Lead Gen | `128 MB` | `$0` | **`$0.00075` (`$0.75/1K`)** | **`$0.00049` (`$0.49/1K`)** | Syntax, disposable-domain and DoH `MX/SPF/DMARC` checks at `$0`; no SMTP mailbox check unless you pass your own relay, and only relay-confirmed results are billed at these prices |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h) | **Live** | Lead Gen / AI | `256 MB` | `$0.00005` | `$0.001` (`+$0.002` assets) | `$0.0007` (`+$0.0014`) | Direct `/anji/_/rpc/` calls across Search, Image & Video ads |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper?fpr=fp2m8h) | **Live** | Social / KR | `256 MB` | `$0.00005` | `$0.002` (F) / `$0.0018` (B) | `$0.0014` (`$1.40/1K`) | SmartEditor blog parser + official Cafe v2.1 API + `comments` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | **Live** | E-Commerce / KR | `256 MB` | `$0.00005` | `$0.0025` (F) / `$0.0022` (B) | `$0.0018` (`$1.80/1K`) | Dual Global USD + domestic KRW catalog, Top 100 Best Sellers, `todaySpecial` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | **Live** | E-Commerce / KR | `256 MB` | `$0.00005` | `$0.002` search / `$0.007` (F), `$0.0065` (B) detail | `$0.0014` / `$0.0055` | 3-layer RSC/JSON-LD parser, `excludeAds: true`, `organicRank`, `isRocket` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api?fpr=fp2m8h) | **Live** | Jobs / Lead Gen | `256 MB` | `$0.00005` | `$0.002` (F) / `$0.0018` (B) | `$0.0012` (`$1.20/1K`) | Direct Greenhouse, Lever & Ashby JSON boards (`$0` proxy) + salary parsing |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api?fpr=fp2m8h) | **Live** | Videos / AI | `256 MB` | `$0.00005` | `$0.0025` (F) / `$0.0022` (B) | `$0.0015` (`$1.50/1K`) | Innertube `EgIQAg==` channel filter, `@handle` -> `UC...`, `rssUrl` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api?fpr=fp2m8h) | **Live** | Marketing / MCP | `256 MB` | `$0.00005` | `$0.012` (F) / `$0.010` (B) | `$0.009` (`$9.00/1K`) | Zero-login SSR `window.__APP_DATA__` -> 40+ traffic, keyword, competitor & firmographic fields |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor?fpr=fp2m8h) | **Live** | SEO / AI / MCP | `256 MB` | `$0.00005` | `$0.025` AIO / `$0.048` Perp | `$0.018` / `$0.040` / `$0.015` BYOK | Track Google AI Overviews, Perplexity, ChatGPT & Gemini + `organic_brand_rank` & `aio_displacement_risk` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h) | **Live** | E-Commerce / MCP | `256 MB` | `$0.00005` | `$0.003` list / `$0.006` PDP | `$0.0024` / `$0.0045` | Zero-browser SSR HTTP/2 TikTok Shop US categories, `/us/k/` search, SKUs, stock, `sold_count`, sellers & reviews |

### More TikTok Shop & Google Trends Actors

| # | Actor & Store URL | Status | Vertical Focus |
|---:|---|---|---|
| 14 | [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) | **Live** | Dedicated US category best-seller leaderboards, rank velocity, and unit volume snapshots |
| 15 | [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) | **Live** | Full storefront catalog, merchant ratings, shop-wide sold volume, and SKU inventory audits |
| 16 | [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api?fpr=fp2m8h) | **Live** | Zero-browser interest-over-time series, rising breakout queries, and regional demand spikes |

---

## Instant Claude Desktop & Cursor MCP Setup + Published Tasks Discovery

Connect through Apify's hosted MCP server: `https://mcp.apify.com?tools=actors,docs,tasks` for the full hub, or `https://mcp.apify.com?tools=studio001/<slug>` for a single Actor.

> **Published Tasks Discovery Tip:** Connect your MCP client to **`https://mcp.apify.com?tools=actors,docs,tasks`** (already wired into `studio001-apify-hub` in both MCP configs below). Including `tasks` lets Claude, Cursor, and Codex discover **Published Tasks** — ready-to-run, copy-paste parameter presets published directly on Studio 001 Store pages so your agent never has to guess input schemas.

### Option 1: Claude Desktop (`mcp/claude_desktop_config.json`)
Copy [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) into your Claude Desktop config (`%APPDATA%\Claude\claude_desktop_config.json` on Windows or `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS) and replace `YOUR_APIFY_API_TOKEN`.

### Option 2: Cursor Native Streamable HTTP (`mcp/cursor_mcp.json`)
Copy [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) to `.cursor/mcp.json`. Cursor connects to `mcp.apify.com` over streamable HTTP without `mcp-remote`.

### Option 3: Install the Agent Skill (`SKILL.md`)
Copy [`skills/studio001-apify/SKILL.md`](./skills/studio001-apify/SKILL.md) into `.agents/skills/studio001-apify/` so Claude Code / OpenAI Codex / Antigravity agents select the optimal Actor and Clay/n8n chain automatically.

---

## Clay & n8n GTM Quickstart

- **Clay HTTP API & Waterfalls (`clay/`):**
  - [`clay/README.md`](./clay/README.md) — Copy-paste Clay **HTTP API** column templates (`run-sync-get-dataset-items` with an `Authorization: Bearer` header) for `#4 Email Verifier`, `#5 Google Ads`, `#9 ATS Jobs`, `#11 Similarweb`, and `#13 TikTok Shop`.
  - [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md) — Multi-step GTM waterfalls (`#11 Similarweb -> #12 AEO aio_displacement_risk -> #4 B2B Email`).
- **n8n Workflows ([`n8n/README.md`](./n8n/README.md) — 12 Importable Templates, validated by [`scripts/validate_n8n_templates.py`](./scripts/validate_n8n_templates.py)):**
  - [`n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json`](./n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json) — **36 nodes:** Compliant Mon/Thu `#14` TikTok Shop US Fashion & Home Best Sellers (strictly filtering out regulated skincare/supplements + verifying high-res product image URLs) + `#15` Seller Storefront health check -> OpenAI Vision QA + 3-Asset AI UGC Studio Shot Briefs (`Face Card + Everyday Background + Product`) + split motion controls + TikTok AIGC disclosure checklist -> `Production_Queue`/Slack `#ai-ugc-studio`, `Manual_Review` (incl. orbits or reveals of an angle no listing photo covers), `Archive` + batch compliance summary + Error Trigger (`$0.25` cap; [Creator Portal copy](./n8n/SUBMISSION_COPY_AI_UGC.md), fixture tests in [`tests/n8n/`](./tests/n8n/)).
  - [`n8n/competitor_hiring_techstack_hn_radar.json`](./n8n/competitor_hiring_techstack_hn_radar.json) — **25 nodes:** Weekly `#27` Enterprise ATS (Workday/SmartRecruiters/Workable) + `#18` Tech Stack/DNS/`llms.txt` Delta + `#22` Hacker News Buzz -> OpenAI executive threat brief -> 3-tier Slack/Sheets routing + Error Trigger (`$0.50` cap).
  - [`n8n/github_b2b_email_verifier_ai_outreach.json`](./n8n/github_b2b_email_verifier_ai_outreach.json) — **New (31 nodes):** Weekly `#29` GitHub Trending & Direct Repo Homepages + `#18` Tech Stack + `#4` B2B Email Validator (MX/SPF/DMARC) -> strict gate that passes only relay-confirmed emails (needs your own SMTP relay) -> OpenAI technical outreach + Gmail Drafts + Slack/CRM routing (`$0.47` cap).
  - [`n8n/yc_startup_techstack_ai_lead_scorer.json`](./n8n/yc_startup_techstack_ai_lead_scorer.json) — **23 nodes:** Weekly `#19` Y Combinator startups + `#18` live tech stack/DNS/RDAP/`llms.txt` -> OpenAI ICP scorer -> Hot Slack/CRM, Watchlist & Archive (`$0.40` cap).
  - [`n8n/tiktok_shop_us_bestsellers_monitor.json`](./n8n/tiktok_shop_us_bestsellers_monitor.json) — **Upgraded (24 nodes):** Daily `#14` TikTok Shop Best Sellers + historical rank/price diff + `#15` Seller Storefront catalog/rating audit -> OpenAI UGC & margin brief -> 3-tier Sheets/Slack routing + Error Trigger (`$0.40` cap).
  - [`n8n/google_ads_transparency_competitor_spy.json`](./n8n/google_ads_transparency_competitor_spy.json) — **New:** Weekly `#5` Google Ads Transparency creative diff -> Notion database + Slack creative alert.
  - [`n8n/b2b_email_verify_crm_hygiene.json`](./n8n/b2b_email_verify_crm_hygiene.json) — **New:** `#4` batch email check (syntax, MX/SPF/DMARC) -> CRM webhook sync of relay-confirmed rows only (needs your own SMTP relay); every other row, including `mx_valid_smtp_unchecked`, is held on a `$0` branch.
  - [`n8n/aeo_similarweb_gtm_enrichment.json`](./n8n/aeo_similarweb_gtm_enrichment.json) — Weekly `#11 Similarweb` -> `#12 AEO Displacement` -> `#4` decision-maker email checks through the synchronous run API.
  - [`n8n/google_hotels_slack_monitor.json`](./n8n/google_hotels_slack_monitor.json) — 12h scheduled OTA price comparison & Slack deal alerts.
  - [`n8n/youtube_instagram_viral_notion.json`](./n8n/youtube_instagram_viral_notion.json) — Parallel YouTube chapter markdown + Instagram Reel 3.5s hook analyzer piped into Notion.
  - [`n8n/ats_jobs_b2b_email_crm.json`](./n8n/ats_jobs_b2b_email_crm.json) — Daily ATS hiring signals (`updatedSinceHours: 24`) -> verified buyer contacts -> CRM webhook.
  - [`n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json) — Daily Korean beauty & retail monitor combining Coupang, OliveYoung, and Naver Blog/Cafe.

---

## Publish-Ready Technical Tutorials (`docs/tutorials/`)

- [How to Scrape TikTok Shop US Products, Sellers & Reviews Without a Headless Browser](./docs/tutorials/tiktok-shop-us-data-without-browser.md)
- [Spy on Competitor Google Ads Creatives with Direct Internal RPC (`256 MB` vs `4 GB` Playwright)](./docs/tutorials/google-ads-transparency-direct-rpc-spy.md)
- [B2B Email Checks with Dataset Chaining: Syntax, MX, SPF and DMARC at $0](./docs/tutorials/b2b-email-verification-under-1-dollar-per-1k.md)
- [Verify Apify Dataset Emails with n8n: No CSV Export](./docs/tutorials/apify-dataset-email-verification-n8n.md)
- [Build TikTok Shop UGC Shot Briefs with Apify, OpenAI, Google Sheets, and n8n](./docs/tutorials/tiktok-shop-ugc-n8n-apify.md)
- [Build a Google Hotels Rate-Parity Monitor with Apify and n8n](./docs/tutorials/google-hotels-rate-parity-n8n.md)
- [매일 아침 쿠팡 검색 결과를 어제와 대조하는 일, Slack 알림으로 줄이기 (Korean)](./docs/tutorials/coupang-price-rank-change-alerts-ko.md)

---

## npm Packages (Node.js)

Typed ESM clients for Node.js 18+ that run Studio 001 Actors with your own `APIFY_TOKEN`. Source in [`npm/`](./npm); releases are published from GitHub Actions with npm trusted publishing ([`npm-publish.yml`](./.github/workflows/npm-publish.yml)).

| Package | Actors | Install |
|---|---|---|
| [`coupang-scraper`](https://www.npmjs.com/package/coupang-scraper) | Coupang search, product detail, search and detail pro | `npm i coupang-scraper` |
| [`oliveyoung-scraper`](https://www.npmjs.com/package/oliveyoung-scraper) | Olive Young Global and Korea products, best sellers, reviews | `npm i oliveyoung-scraper` |
| [`instagram-reels-transcript-api`](https://www.npmjs.com/package/instagram-reels-transcript-api) | Instagram Reels transcripts and opening hooks | `npm i instagram-reels-transcript-api` |

---

## Python Quickstart

```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"

# 1. Run one Actor through run-sync-get-dataset-items and print its dataset items
python run_sync_demo.py --actor aeo

# 2. Find lowest OTA hotel rates across Booking / Expedia / Agoda / Official sites
python hotels_lowest_ota.py --query "hotels in Tokyo" --max-results 10 --ota-limit 5

# 3. Discover YouTube channels (#10) -> pull RSS -> extract RAG transcripts (#2)
python youtube_channel_to_transcript.py --query "AI automation" --max-channels 3 --videos-per-channel 2

# 4. Scrape live Greenhouse/Ashby hiring boards (#9) -> harvest and check B2B emails (#4)
python ats_jobs_to_b2b_email.py --board greenhouse:stripe --board ashby:openai --updated-since-hours 168
```

---

## Custom B2B Pipelines & Enterprise Setup

Need a bespoke zero-browser scraper, private Port-25 / residential proxy pipeline, high-throughput Clay enrichment column, or custom n8n enterprise automation?

- **Contact Studio 001:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify Store Profile:** [`https://apify.com/studio001?fpr=fp2m8h`](https://apify.com/studio001?fpr=fp2m8h)

---

## Contributing & License

- Licensed under the [MIT License](./LICENSE).
- Issues, feature requests, and n8n/MCP integration PRs are welcome! Never commit API keys or personal tokens.
