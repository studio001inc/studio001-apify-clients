# Studio 001 — Apify Clients, Standby REST & MCP Bundle, Clay, n8n & AI Skills

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001)
[![MCP Ready](https://img.shields.io/badge/MCP-11%20Standby%20%2Fmcp%20%2B%20Hub-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-5%20Workflows-ff6d5a)](./n8n)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-B2B%20Recipes-blue)](./clay/clay_enrichment_waterfalls.md)

Production-ready starter kit for **Studio 001's 13 Zero-Browser Pay-Per-Event Apify APIs** (`Verified Developer`) — including ready-to-copy **Claude Desktop & Cursor MCP configs** (`mcp.apify.com` + **11 direct real-time `/mcp` Standby endpoints**), **5 importable n8n workflow templates**, **Clay B2B GTM enrichment recipes**, **Python/TypeScript pipelines**, [`llms.txt`](./llms.txt), and a **Claude / OpenAI / Codex Skill (`SKILL.md`)**.

Every Studio 001 Actor replaces bloated `2,048–4,096 MB` Playwright containers with direct RPC/HTTP JSON transport (`128–256 MB` RAM default; `1,024 MB` only for Whisper audio reels), **$0.00005** run initialization, **`$0` charges on failed/empty/unavailable targets**, and hard `maxTotalChargeUsd` spending caps.

---

## Why Studio 001 Zero-Browser Actors?

- **Standby Real-Time REST + Native `/mcp` (11 of 13 Actors)**: 11 Actors (`#1, #2, #4, #5, #6, #7, #9, #10, #11, #12, #13`) keep warm containers ready at `https://studio001--<slug>.apify.actor/api/run` and `/mcp` with `LIMITED_PERMISSIONS` + `128–256 MB` RAM.
- **$0.00005 Start Fee + $0 on Failed Targets**: Unavailable videos, private Reels, invalid emails, member-only Naver posts, blocked domains, or missing AI engines never trigger item billing.
- **Hard Spend Guards (`maxTotalChargeUsd`)**: Cap every cron, AI agent MCP call, Clay waterfall, or n8n workflow to the cent.
- **Polite & Compliant**: Fails fast on CAPTCHA/Turnstile/login walls without credential pools or bypassing protections.

---

## Real-Time Standby REST & Native `/mcp` Endpoints (11 Actors)

| # | Slug | Store Rollout | Standby / Native MCP URL (`LIMITED_PERMISSIONS`) | MCP Tool Name | RAM |
|---:|---|---|---|---|---:|
| 1 | `google-hotels-multi-ota-monitor` | **Live in Store** | `https://studio001--google-hotels-multi-ota-monitor.apify.actor/mcp` | `search_google_hotels` | `256 MB` |
| 2 | `youtube-transcript-chapters-pro-api` | **Live in Store** | `https://studio001--youtube-transcript-chapters-pro-api.apify.actor/mcp` | `extract_youtube_transcript` | `256 MB` |
| 4 | `b2b-email-finder-smtp-mx-verifier` | **Live in Store** | `https://studio001--b2b-email-finder-smtp-mx-verifier.apify.actor/mcp` | `verify_b2b_email` | `128 MB` |
| 5 | `google-ads-transparency-direct-rpc` | **Live in Store** | `https://studio001--google-ads-transparency-direct-rpc.apify.actor/mcp` | `search_google_ads_transparency` | `256 MB` |
| 6 | `naver-blog-cafe-pro-scraper` | **Standby Verified** *(Launching 22:47 KST)* | `https://studio001--naver-blog-cafe-pro-scraper.apify.actor/mcp` | `search_naver_blog_cafe` | `256 MB` |
| 7 | `oliveyoung-global-kr-beauty-api` | **Standby Verified** *(Launching 22:47 KST)* | `https://studio001--oliveyoung-global-kr-beauty-api.apify.actor/mcp` | `search_oliveyoung_products` | `256 MB` |
| 9 | `ats-jobs-direct-api` | **Standby Verified** *(Launching 22:47 KST)* | `https://studio001--ats-jobs-direct-api.apify.actor/mcp` | `search_ats_jobs` | `256 MB` |
| 10 | `youtube-channel-search-pro-api` | **Standby Verified** *(Launching 22:47 KST)* | `https://studio001--youtube-channel-search-pro-api.apify.actor/mcp` | `search_youtube_channels` | `256 MB` |
| 11 | `similarweb-traffic-channel-intel-api` | **Standby Verified** *(Launching 11-30)* | `https://studio001--similarweb-traffic-channel-intel-api.apify.actor/mcp` | `analyze_similarweb_domain` | `256 MB` |
| 12 | `ai-search-aeo-brand-monitor` | **Standby Verified** *(Launching 11-30)* | `https://studio001--ai-search-aeo-brand-monitor.apify.actor/mcp` | `check_ai_search_visibility` | `256 MB` |
| 13 | `tiktok-shop-products-sellers-api` | **Standby Verified** *(Launching 11-30)* | `https://studio001--tiktok-shop-products-sellers-api.apify.actor/mcp` | `scrape_tiktok_shop` | `256 MB` |

```bash
# Test live native /mcp JSON-RPC 2.0 or synchronous REST /api/run immediately:
python python/standby_realtime_demo.py --actor email --email "security@stripe.com"
```

---

## 13-Actor Benchmark & PPE Pricing Catalog (`$0.00005` Start Fee)

| # | Actor & Store Link | Rollout Status | Category | RAM | Start Fee | Per-Item (Free / Bronze) | Gold Tier | Key Differentiator |
|---:|---|---|---|---|---:|---:|---:|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor) | **Live + Standby MCP** | Travel / AI | `256 MB` | `$0.00005` | `$0.003` (`+$0.0015` OTA) | `$0.002` (`+$0.001`) | Direct `AtySUc` RPC + Booking/Expedia/Agoda/Official matrix |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api) | **Live + Standby MCP** | Videos / AI | `256 MB` | `$0.00005` | `$0.002` (`$2.00/1K`) | `$0.0012` (`$1.20/1K`) | 4-tier Innertube fallback + RAG `chapterMarkdown`, `srt`, `vtt` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor) | **Live** | Social / AI | `1,024 MB` | `$0.00005` | `$0.005` (`$5.00/1K`) | `$0.0038` (`$3.80/1K`) | Audio-only DASH (`~190 KB`) + `openingHook3s` + local/Groq Whisper |
| 4 | [**B2B Email Finder & SMTP/MX Verifier**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier) | **Live + Standby MCP** | Lead Gen | `128 MB` | `$0.00005` | `$0.004` (F) / `$0.0035` (B) | `$0.0025` (`$2.50/1K`) | Port-25 HTTP relay + `$0` on invalid/bounced + DoH `MX/SPF/DMARC` |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc) | **Live + Standby MCP** | Lead Gen / AI | `256 MB` | `$0.00005` | `$0.001` (`+$0.002` assets) | `$0.0007` (`+$0.0014`) | Direct `/anji/_/rpc/` calls across Search, Image & Video ads |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper) | **Standby + Launch 22:47 KST** | Social / KR | `256 MB` | `$0.00005` | `$0.002` (F) / `$0.0018` (B) | `$0.0014` (`$1.40/1K`) | SmartEditor blog parser + official Cafe v2.1 API + `comments` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api) | **Standby + Launch 22:47 KST** | E-Commerce / KR | `256 MB` | `$0.00005` | `$0.0025` (F) / `$0.0022` (B) | `$0.0018` (`$1.80/1K`) | Dual Global USD + domestic KRW catalog, Top 100 Best Sellers, `todaySpecial` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api) | **Launch 22:47 KST** | E-Commerce / KR | `256 MB` | `$0.00005` | `$0.002` search / `$0.007` (F), `$0.0065` (B) detail | `$0.0014` / `$0.0055` | 3-layer RSC/JSON-LD parser, `excludeAds: true`, `organicRank`, `isRocket` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api) | **Standby + Launch 22:47 KST** | Jobs / Lead Gen | `256 MB` | `$0.00005` | `$0.002` (F) / `$0.0018` (B) | `$0.0012` (`$1.20/1K`) | Direct Greenhouse, Lever & Ashby JSON boards (`$0` proxy) + salary parsing |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api) | **Standby + Launch 22:47 KST** | Videos / AI | `256 MB` | `$0.00005` | `$0.0025` (F) / `$0.0022` (B) | `$0.0015` (`$1.50/1K`) | Innertube `EgIQAg==` channel filter, `@handle` -> `UC...`, `rssUrl` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api) | **Standby Verified** *(Launch 11-30)* | Marketing / MCP | `256 MB` | `$0.00005` | `$0.012` (F) / `$0.010` (B) | `$0.009` (`$9.00/1K`) | Zero-login SSR `window.__APP_DATA__` -> 40+ traffic, keyword, competitor & firmographic fields |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor) | **Standby Verified** *(Launch 11-30)* | SEO / AI / MCP | `256 MB` | `$0.00005` | `$0.025` AIO / `$0.048` Perp | `$0.018` / `$0.040` / `$0.015` BYOK | Track Google AI Overviews, Perplexity, ChatGPT & Gemini + `organic_brand_rank` & `aio_displacement_risk` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api) | **Standby Verified** *(Launch 11-30)* | E-Commerce / MCP | `256 MB` | `$0.00005` | `$0.003` list / `$0.006` PDP | `$0.0024` / `$0.0045` | Zero-browser SSR HTTP/2 TikTok Shop US categories, `/us/k/` search, SKUs, stock, `sold_count`, sellers & reviews |

---

## Instant Claude Desktop & Cursor MCP Setup

Connect via either Apify's unified MCP Hub (`https://mcp.apify.com`) OR directly to any of the **11 real-time Standby `/mcp` endpoints** (`https://studio001--<slug>.apify.actor/mcp`).

### Option 1: Claude Desktop (`mcp/claude_desktop_config.json`)
Copy [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) into your Claude Desktop config (`%APPDATA%\Claude\claude_desktop_config.json` on Windows or `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS) and replace `YOUR_APIFY_API_TOKEN`.

### Option 2: Cursor Native Streamable HTTP (`mcp/cursor_mcp.json`)
Copy [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) to `.cursor/mcp.json`. Cursor natively connects directly to the `/mcp` HTTP endpoints without `mcp-remote`.

### Option 3: Install the Agent Skill (`SKILL.md`)
Copy [`skills/studio001-apify/SKILL.md`](./skills/studio001-apify/SKILL.md) into `.agents/skills/studio001-apify/` so Claude Code / OpenAI Codex / Antigravity agents select the optimal Actor and Clay/n8n chain automatically.

---

## Clay & n8n GTM Quickstart

- **Clay Waterfalls:** See [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md) for copy-paste Clay `Run Apify Actor` & `HTTP API` recipes (`#11 Similarweb -> #12 AEO aio_displacement_risk -> #4 B2B Email`).
- **n8n Workflows (`n8n/` — 5 Importable Templates):**
  - [`n8n/aeo_similarweb_gtm_enrichment.json`](./n8n/aeo_similarweb_gtm_enrichment.json) — Weekly `#11 Similarweb` -> `#12 AEO Displacement` -> `#4 Verified Decision-Maker Email` over Standby REST.
  - [`n8n/google_hotels_slack_monitor.json`](./n8n/google_hotels_slack_monitor.json) — 12h scheduled OTA price comparison & Slack deal alerts.
  - [`n8n/youtube_instagram_viral_notion.json`](./n8n/youtube_instagram_viral_notion.json) — Parallel YouTube chapter markdown + Instagram Reel 3.5s hook analyzer piped into Notion.
  - [`n8n/ats_jobs_b2b_email_crm.json`](./n8n/ats_jobs_b2b_email_crm.json) — Daily ATS hiring signals (`updatedSinceHours: 24`) -> verified buyer contacts -> CRM webhook.
  - [`n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./n8n/korean_ecommerce_coupang_oliveyoung_naver_monitor.json) — Daily Korean beauty & retail monitor combining Coupang, OliveYoung, and Naver Blog/Cafe.

---

## Python & TypeScript Quickstart

```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"

# 1. Real-time Standby /mcp or /api/run demo across all 10 Standby actors (#1, #2, #4, #5, #6, #7, #9, #10, #11, #12)
python standby_realtime_demo.py --actor aeo

# 2. Find lowest OTA hotel rates across Booking / Expedia / Agoda / Official sites
python hotels_lowest_ota.py --query "hotels in Tokyo" --max-results 10 --ota-limit 5

# 3. Discover YouTube channels (#10) -> pull RSS -> extract RAG transcripts (#2)
python youtube_channel_to_transcript.py --query "AI automation" --max-channels 3 --videos-per-channel 2

# 4. Scrape live Greenhouse/Ashby hiring boards (#9) -> verify deliverable B2B emails (#4)
python ats_jobs_to_b2b_email.py --board greenhouse:stripe --board ashby:openai --updated-since-hours 168
```

---

## Contributing & License

- Licensed under the [MIT License](./LICENSE).
- Issues, feature requests, and n8n/MCP integration PRs are welcome! Never commit API keys or personal tokens.
