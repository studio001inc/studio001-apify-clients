# Studio 001 — Apify Clients, Standby REST & MCP Bundle, Clay, n8n & AI Skills

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001)
[![MCP Ready](https://img.shields.io/badge/MCP-11%20Standby%20%2Fmcp%20%2B%20Hub-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-8%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

Produktionsreifes Starter-Kit für **Studio 001's 13 Zero-Browser Pay-Per-Event Apify APIs + Wave-5 Vertical Suites** (`Verified Developer`). Enthält sofort einsetzbare **Claude Desktop & Cursor MCP-Konfigurationen** (`https://mcp.apify.com?tools=actors,docs,tasks` + **11 Echtzeit-Standby-`/mcp`-Endpunkte**), **8 importierbare n8n-Workflows**, **Clay HTTP-API- & GTM-Waterfall-Vorlagen**, **Python-Pipelines**, [`llms.txt`](./llms.txt) sowie einen **AI Agent Skill (`SKILL.md`)**.

Jeder Studio 001 Actor ersetzt schwere `2.048–4.096 MB` Playwright-Browser durch direkte RPC/HTTP-JSON-Aufrufe (`128–256 MB` RAM Standard), **`$0.00005`** Startgebühr, **`$0` Kosten bei Fehlern oder leeren Zielen** und strikte Budgetlimits via `maxTotalChargeUsd`.

> **Neues Preis-Highlight (`#4 B2B Email Finder & Verifier`):** Zustellbare B2B-E-Mail-Verifizierung jetzt für **`$0.49–$0.75/1K`** (`$0.00075` Free/Bronze → `$0.00049` Gold+, `$0` bei ungültigen/abgelehnten Adressen) — 70–85 % günstiger als ZeroBounce, NeverBounce oder BounceVerify.

---

## Anwendungsfälle & Stärken

- **B2B Lead-Enrichment & CRM-Hygiene**: Similarweb-Traffic (`#11`) → AI-Search AEO-Sichtbarkeit (`#12`) → ATS-Jobsignale (`#9`) → E-Mail-Prüfung per Syntax und MX/SPF/DMARC (`#4`, `$0`) direkt in Clay oder n8n.
- **E-Commerce Intelligence (US TikTok Shop & Korea)**: Produkte, Bewertungen und Händler auf TikTok Shop US (`#13`) + Wave-5 (`#14`, `#15`) sowie OliveYoung (`#7`), Coupang (`#8`) und Naver (`#6`).
- **Ad-Monitoring, Reise-OTAs & Video-RAG**: Google Ads Transparency Direct-RPC (`#5`), Google Hotels Multi-OTA Preisvergleich (`#1`), YouTube-Transkripte & Kapitel (`#2`) und Instagram Reels Hook-Analyse (`#3`).
- **11 Standby-`/mcp`-Endpunkte**: Synchroner Agenten-Zugriff ohne Cold-Start über `https://studio001--<slug>.apify.actor/mcp`.

---

## Vollständiger Actor-Katalog (`#1–#13` & `Wave-5`)

| # | Actor & Store-Link | Status | Kategorie | RAM | Preis (Free/Bronze → Gold) | Standby `/mcp` Tool |
|---:|---|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor) | **Live** | Travel / AI | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) | `search_google_hotels` |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api) | **Live** | Video / RAG | `256 MB` | `$0.002` → `$0.0012` | `extract_youtube_transcript` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor) | **Live** | Social / AI | `1.024 MB` | `$0.005` → `$0.0038` (`+$0.003` je angefangene Minute über 61 s) | *Batch / Hub* |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier) | **Live** | Lead Gen | `128 MB` | **`$0`** (Syntax, MX/SPF/DMARC; SMTP-Prüfung nur mit eigenem Relay: `$0.75/1K` → `$0.49/1K`) | `verify_b2b_email` |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc) | **Live** | Ad Intel | `256 MB` | `$0.001` → `$0.0007` | `search_google_ads_transparency` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper) | **Live** | Social / KR | `256 MB` | `$0.002` → `$0.0014` | `search_naver_blog_cafe` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api) | **Live** | K-Beauty | `256 MB` | `$0.0025` → `$0.0018` | `search_oliveyoung_products` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api) | **Live** | E-Commerce KR | `256 MB` | `$0.002`→`$0.0014` / `$0.007`→`$0.0055` | *Batch / Hub* |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api) | **Live** | Recruiting | `256 MB` | `$0.002` → `$0.0012` | `search_ats_jobs` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api) | **Live** | Creator / AI | `256 MB` | `$0.0025` → `$0.0015` | `search_youtube_channels` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api) | **Wave-4** *(Launch 2026-11-30)* | Marketing | `256 MB` | `$0.012` → `$0.009` | `analyze_similarweb_domain` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor) | **Wave-4** *(Launch 2026-11-30)* | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` | `check_ai_search_visibility` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api) | **Wave-4** *(Launch 2026-11-30)* | E-Commerce US | `256 MB` | `$0.003`→`$0.0024` / `$0.006`→`$0.0045` | `scrape_tiktok_shop` |

**Kommende Wave-5 Vertical Suites (Launch `2026-12-01`):**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper) — US-Kategorie-Bestseller, Ranglisten und Absatzdynamik
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper) — Vollständige Händler-Kataloge, Bewertungen und Lagerbestände
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api) — Zeitreihen, Breakout-Queries und regionale Nachfrage ohne Browser

---

## Schnellstart (Quickstart)

### 1. Claude Desktop & Cursor MCP + Published Tasks Tipp
- **Claude Desktop**: [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) übernehmen und `YOUR_APIFY_API_TOKEN` ersetzen.
- **Cursor**: [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) nach `.cursor/mcp.json` kopieren.
- **Published Tasks Tipp**: Verbinden Sie Ihren Client mit **`https://mcp.apify.com?tools=actors,docs,tasks`**, damit KI-Agenten vorkonfigurierte **Published Tasks** (verifizierte Beispiel-Presets) direkt aus dem Apify Store laden können.

### 2. n8n-Workflows, Clay & Technische Tutorials
- **8 n8n-Workflows** ([`n8n/README.md`](./n8n/README.md)): TikTok Shop US Best-Sellers Monitor, Google Ads Competitor Creative Diff, B2B Email CRM Hygiene (`$0.49/1K`), AEO+Similarweb GTM u.v.m.
- **Clay HTTP-API-Vorlagen** ([`clay/README.md`](./clay/README.md) & [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): Kopierfertige Spalten-Templates für `#4, #5, #9, #11, #13`.
- **Tutorials** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): Schritt-für-Schritt-Guides für TikTok Shop US, Google Ads Direct-RPC und E-Mail-Verifizierung unter `$1/1K`.

### 3. Python CLI
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python standby_realtime_demo.py --actor email --email "security@stripe.com"
```

---

## Individuelle B2B-Pipelines & Enterprise-Setup

Sie benötigen maßgeschneiderte Zero-Browser-Scraper, dedizierte Port-25-/Proxy-Pipelines oder Enterprise-Workflows in Clay und n8n?

- **Kontakt:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify Store:** [`https://apify.com/studio001`](https://apify.com/studio001)
- **Lizenz:** [MIT License](./LICENSE)
