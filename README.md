# Studio 001 — Apify Clients, MCP Bundle, n8n Templates & AI Skills

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Store](https://img.shields.io/badge/Apify-Studio%20001-00aa5b)](https://apify.com/studio001)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-4%20Workflows-ff6d5a)](./n8n)

Production-ready starter kit for **Studio 001's 10 High-Reliability Zero-Browser Apify APIs** — including ready-to-copy **Claude Desktop & Cursor MCP configs**, **4 importable n8n workflow templates**, **Python/TypeScript SDK pipelines**, and a **Claude / OpenAI / Codex Skill (`SKILL.md`)**.

Every Studio 001 Actor replaces bloated `2,048–4,096 MB` Playwright browser containers with direct RPC/HTTP JSON transport (`128–512 MB` RAM), Pay-Per-Event (PPE) billing, **`$0` charges on failed/empty/unavailable targets**, and built-in `maxTotalChargeUsd` spending caps.

---

## Why Studio 001 Zero-Browser Actors?

- **Up to 10x Lower Memory & Latency**: Direct `batchexecute`, Innertube, BFF JSON, and DNS/SMTP protocols instead of headless Chromium.
- **$0 Charge on Failed Targets**: Unavailable videos, private Reels, invalid emails, member-only Naver posts, or empty searches never trigger item billing.
- **Hard Spend Guards (`maxTotalChargeUsd`)**: Cap every automated cron, MCP agent call, or n8n workflow at the exact dollar threshold you choose.
- **Polite & Compliant**: Fails fast on CAPTCHA/Turnstile/anti-bot challenge gates without bypassing protections.

---

## 10-Actor Benchmark & PPE Pricing Catalog

| # | Actor & Store Link | Category | Memory | Start Fee | Per-Item (Free / Bronze) | Gold Tier | Key Differentiator |
|---:|---|---|---:|---:|---:|---:|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor) | Travel / AI | `256 MB` | `$0.002` | `$0.003` (`+$0.0015` OTA deep) | `$0.002` (`+$0.001`) | Direct `AtySUc` RPC + EU consent cookies + Booking/Expedia/Agoda/Official matrix (`66.4 ms/item`) |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api) | Videos / AI | `256 MB` | `$0.001` | `$0.002` (`$2.00/1K`) | `$0.0012` (`$1.20/1K`) | 4-tier Innertube fallback + studio chapters + RAG `chapterMarkdown`, `srt`, `vtt`, `estimatedTokens` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor) | Social / AI | `512 MB` | `$0.002` | `$0.005` (`$5.00/1K`) | `$0.0038` (`$3.80/1K`) | Audio-only DASH download (`~190 KB`) + `openingHook3s`, `hookType`, `speakingRateWps` + local/Groq Whisper |
| 4 | [**B2B Email Finder & SMTP/MX Verifier**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier) | Lead Gen | `128 MB` | `$0.001` | `$0.004` (F) / `$0.0035` (B) | `$0.0025` (`$2.50/1K`) | Port-25 HTTP relay bypasses AWS EC2 blocks + `$0` for invalid/bounced + DoH `MX/SPF/DMARC` |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc) | Lead Gen / AI | `256 MB` | `$0.001` | `$0.001` (`+$0.002` assets) | `$0.0007` (`+$0.0014`) | Direct `/anji/_/rpc/` calls (`7.5 ms/ad`, `0.12 KB/ad`) across Search, Image & Video ads |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper) | Social / KR | `256 MB` | `$0.001` | `$0.002` (F) / `$0.0018` (B) | `$0.0014` (`$1.40/1K`) | SmartEditor blog parser + official Cafe v2.1 API + full `bodyText`, `comments`, `readCount` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api) | E-Commerce / KR | `256 MB` | `$0.001` | `$0.0025` (F) / `$0.0022` (B) | `$0.0018` (`$1.80/1K`) | Dual `global.oliveyoung.com` + `oliveyoung.co.kr` search, Top 100 Best Sellers, `todaySpecial` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api) | E-Commerce / KR | `256 MB` | `$0.001` | `$0.002` search / `$0.007` (F), `$0.0065` (B) detail | `$0.0014` search / `$0.0055` detail | 3-layer RSC/JSON-LD parser, `excludeAds: true`, clean `organicRank`, `isRocket`, `vendorItemId` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api) | Jobs / Lead Gen | `256 MB` | `$0.001` | `$0.002` (F) / `$0.0018` (B) | `$0.0012` (`$1.20/1K`) | Direct Greenhouse, Lever & Ashby JSON boards (`$0` proxy) + `updatedSinceHours` delta cron & salary parsing |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api) | Videos / AI | `256 MB` | `$0.001` | `$0.0025` (F) / `$0.0022` (B) | `$0.0015` (`$1.50/1K`) | Innertube `EgIQAg==` channel filter + continuation pagination, `@handle` -> `UC...`, `subscriberCount`, `rssUrl` |

---

## Direct Apify Store Links (All 10 Actors)

1. Google Hotels Multi-OTA Monitor: https://apify.com/studio001/google-hotels-multi-ota-monitor
2. YouTube Transcript & Chapters Pro API: https://apify.com/studio001/youtube-transcript-chapters-pro-api
3. Instagram Reels AI Transcript & Hook Extractor: https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor
4. B2B Email Finder & SMTP/MX Verifier: https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier
5. Google Ads Transparency Direct-RPC: https://apify.com/studio001/google-ads-transparency-direct-rpc
6. Naver Blog & Cafe Pro Scraper: https://apify.com/studio001/naver-blog-cafe-pro-scraper
7. OliveYoung Global & KR Beauty API: https://apify.com/studio001/oliveyoung-global-kr-beauty-api
8. Coupang Search & Product Detail Pro API: https://apify.com/studio001/coupang-search-detail-pro-api
9. ATS Jobs Direct API: https://apify.com/studio001/ats-jobs-direct-api
10. YouTube Channel Search Pro API: https://apify.com/studio001/youtube-channel-search-pro-api

---

## Instant Claude Desktop & Cursor MCP Setup

Connect all 10 Studio 001 Actors to Claude Desktop, Cursor, or Windsurf using Apify's hosted MCP server (`https://mcp.apify.com`).

### Option 1: Claude Desktop (`mcp/claude_desktop_config.json`)

Copy [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) into your Claude Desktop configuration file (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS or `%APPDATA%\Claude\claude_desktop_config.json` on Windows) and replace `YOUR_APIFY_API_TOKEN` with your Apify API token:

```json
{
  "mcpServers": {
    "studio001-apify": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://mcp.apify.com/?tools=actors,docs,studio001/google-hotels-multi-ota-monitor,studio001/youtube-transcript-chapters-pro-api,studio001/instagram-reels-ai-transcript-hook-extractor,studio001/b2b-email-finder-smtp-mx-verifier,studio001/google-ads-transparency-direct-rpc,studio001/naver-blog-cafe-pro-scraper,studio001/oliveyoung-global-kr-beauty-api,studio001/coupang-search-detail-pro-api,studio001/ats-jobs-direct-api,studio001/youtube-channel-search-pro-api",
        "--header",
        "Authorization: Bearer YOUR_APIFY_API_TOKEN"
      ]
    }
  }
}
```

### Option 2: Cursor / Streamable HTTP Native Client

Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "studio001-apify": {
      "url": "https://mcp.apify.com/?tools=actors,docs,studio001/google-hotels-multi-ota-monitor,studio001/youtube-transcript-chapters-pro-api,studio001/instagram-reels-ai-transcript-hook-extractor,studio001/b2b-email-finder-smtp-mx-verifier,studio001/google-ads-transparency-direct-rpc,studio001/naver-blog-cafe-pro-scraper,studio001/oliveyoung-global-kr-beauty-api,studio001/coupang-search-detail-pro-api,studio001/ats-jobs-direct-api,studio001/youtube-channel-search-pro-api",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

> **Single-Actor vs. Full-Suite MCP Mode:** Use `?actors=studio001/<slug>` (e.g. `https://mcp.apify.com/?actors=studio001/google-hotels-multi-ota-monitor`) when connecting a single Actor directly, or `?tools=actors,docs,studio001/...` (shown above and in `mcp/claude_desktop_config.json`) for multi-Actor suite mode with Apify Store discovery (`actors`) and documentation (`docs`) tools enabled.

### Option 3: Install the Agent Skill (`SKILL.md`)

Copy [`skills/studio001-apify/SKILL.md`](./skills/studio001-apify/SKILL.md) into your Claude Code / OpenAI Codex `.agents/skills/studio001-apify/` directory so your coding agent automatically selects the optimal Actor and multi-Actor chain (`#10 -> #2`, `#9 -> #4`, `#7 + #8 + #6`).

---

## n8n Quickstart (4 Importable Workflows)

Each workflow in [`n8n/`](./n8n) calls Apify's synchronous dataset endpoint (`POST /v2/acts/studio001~<slug>/run-sync-get-dataset-items`) and reads your token from `{{ $env.APIFY_TOKEN }}`:

1. **Import**: In n8n, open **Workflows -> Import from File** and pick any JSON template:
   - [`n8n/google_hotels_slack_monitor.json`](./n8n/google_hotels_slack_monitor.json) — 12h scheduled OTA price comparison & Slack deal alerts.
   - [`n8n/youtube_instagram_viral_notion.json`](./n8n/youtube_instagram_viral_notion.json) — Parallel YouTube chapter markdown + Instagram Reel 3.5s hook analyzer piped into Notion.
   - [`n8n/ats_jobs_b2b_email_crm.json`](./n8n/ats_jobs_b2b_email_crm.json) — Daily ATS hiring signals (`updatedSinceHours: 24`) -> domain email discovery & SMTP verification -> CRM webhook.
   - [`n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json) — Daily Korean beauty & retail monitor combining Coupang, OliveYoung, and Naver Blog/Cafe into one Slack digest.
2. **Set Environment Variable**: Configure `APIFY_TOKEN` in your n8n environment (or replace `={{ $env.APIFY_TOKEN }}` with an n8n Credential).
3. **Configure Destination**: Plug in your Slack channel ID, Notion database ID, or CRM webhook URL and activate the schedule.

---

## Python & TypeScript Quickstart

### Python Pipelines (`python/`)

```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"

# 1. Find lowest OTA hotel rates across Booking / Expedia / Agoda / Official sites
python hotels_lowest_ota.py --query "hotels in Tokyo" --max-results 10 --ota-limit 5

# 2. Discover YouTube channels (#10) -> pull RSS -> extract RAG transcripts (#2)
python youtube_channel_to_transcript.py --query "AI automation" --max-channels 3 --videos-per-channel 2

# 3. Scrape live Greenhouse/Ashby hiring boards (#9) -> verify deliverable B2B emails (#4)
python ats_jobs_to_b2b_email.py --board greenhouse:stripe --board ashby:openai --updated-since-hours 168
```

### TypeScript (`apify-client`)

```typescript
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

const run = await client.actor('studio001/youtube-transcript-chapters-pro-api').call({
  urls: ['https://www.youtube.com/watch?v=aircAruvnKk'],
  includeChapters: true,
  outputFormats: ['chapterMarkdown', 'plainText'],
  maxTotalChargeUsd: 0.25,
});

const { items } = await client.dataset(run.defaultDatasetId).listItems();
console.log(items[0].title, items[0].estimatedTokens, items[0].chapterMarkdown);
```

---

## Korean E-Commerce & K-Beauty Intelligence Guide

Korean retail and beauty brands rarely move on a single platform. Studio 001 provides a 3-Actor zero-browser stack that tracks **sell-side shelf rankings, global USD vs domestic KRW pricing, and organic Korean community buzz** simultaneously:

1. **OliveYoung Global vs KR Domestic (`studio001/oliveyoung-global-kr-beauty-api`)**
   - Query `storefront: "both"` to compare English Global USD catalogs against domestic Korean KRW `todaySpecial` (`오특`) and `quickDelivery` (`오늘드림`) promotions.
   - Use `mode: "best_sellers"` and `mode: "popular_keywords"` to spot breakout K-Beauty SKUs and rising search keywords before they trend globally.
2. **Coupang Organic Shelf & Rocket Velocity (`studio001/coupang-search-detail-pro-api`)**
   - Keep `excludeAds: true` to strip sponsored placements and measure true `organicRank` alongside `isRocket`, `isRocketGlobal`, `discountRate`, and `reviewCount`.
   - Switch to `mode: "detail"` for specific `productId` / URLs to extract `itemId`, `vendorItemId`, `sellerName`, and structured `specifications`.
3. **Naver Blog & Cafe Consumer Sentiment (`studio001/naver-blog-cafe-pro-scraper`)**
   - Pair SKU names from OliveYoung and Coupang with `sources: ["blog", "cafe"]` and `includeComments: true` to monitor authentic Korean skincare reviews and community threads—paying `$0` for member-only or deleted posts.

Combine all three out of the box with [`n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json).

---

## Contributing & License

- Licensed under the [MIT License](./LICENSE).
- Issues, feature requests, and n8n/MCP integration PRs are welcome! Please never commit API keys or personal tokens.
