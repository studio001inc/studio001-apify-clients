# Studio 001: Apify Clients, MCP-Konfigurationen, Clay, n8n & AI Skills

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001?fpr=fp2m8h)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-9%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

Produktionsreifes Starter-Kit für **Studio 001's 13 Zero-Browser Pay-Per-Event Apify APIs + Wave-5 Vertical Suites** (`Verified Developer`). Enthält sofort einsetzbare **Claude Desktop & Cursor MCP-Konfigurationen** (`https://mcp.apify.com?tools=actors,docs,tasks` als Hub und ein `mcp.apify.com`-Server pro Actor), **9 importierbare n8n-Workflows**, **Clay HTTP-API- & GTM-Waterfall-Vorlagen**, **Python-Pipelines**, [`llms.txt`](./llms.txt) sowie einen **AI Agent Skill (`SKILL.md`)**.

Jeder Studio 001 Actor ersetzt schwere `2.048–4.096 MB` Playwright-Browser durch direkte RPC/HTTP-JSON-Aufrufe (`128–256 MB` RAM Standard), **`$0.00005`** Startgebühr, **`$0` Kosten bei Fehlern oder leeren Zielen** und strikte Budgetlimits via `maxTotalChargeUsd`.

> **`#4` Website Business Contacts (2026-12-27):** liest Firmenwebsites und liefert die dort veröffentlichten Funktionsadressen (info@, sales@ usw.), offiziellen Telefonnummern und Social-Media-Links samt `MX/SPF/DMARC`-Einträgen. Pro Firmenwebsite mit Kontakt `$0.0015` Free bis `$0.0009` Gold (`$0.90–$1.50/1K`), keine Startgebühr, `$0` für Websites ohne Kontakt. Persönliche E-Mail-Adressen werden nicht geliefert, und ob ein Postfach existiert, wird nicht geprüft.

---

## Anwendungsfälle & Stärken

- **B2B Lead-Enrichment & CRM-Hygiene**: Similarweb-Traffic (`#11`) → AI-Search AEO-Sichtbarkeit (`#12`) → ATS-Jobsignale (`#9`) → Kontakte von Firmenwebsites (`#4`) direkt in Clay oder n8n.
- **E-Commerce Intelligence (US TikTok Shop & Korea)**: Produkte, Bewertungen und Händler auf TikTok Shop US (`#13`) + Wave-5 (`#14`, `#15`) sowie OliveYoung (`#7`), Coupang (`#8`) und Naver (`#6`).
- **Ad-Monitoring, Reise-OTAs & Video-RAG**: Google Ads Transparency Direct-RPC (`#5`), Google Hotels Multi-OTA Preisvergleich (`#1`), YouTube-Transkripte & Kapitel (`#2`) und Instagram Reels Hook-Analyse (`#3`).
- **MCP und synchrone Run-API**: Jeder Actor erscheint unter `https://mcp.apify.com?tools=studio001/<slug>` als Tool `studio001--<slug>`, und ein einziger HTTP-Aufruf an `run-sync-get-dataset-items` mit `Authorization: Bearer`-Header startet ihn und liefert die Dataset-Ergebnisse zurück.

---

## Vollständiger Actor-Katalog

| # | Actor & Store-Link | Status | Kategorie | RAM | Preis (Free/Bronze → Gold) |
|---:|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) | **Live** | Travel / AI | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api?fpr=fp2m8h) | **Live** | Video / RAG | `256 MB` | `$0.002` → `$0.0012` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) | **Live** | Social / AI | `1.024 MB` | `$0.005` → `$0.0038` (`+$0.003` je angefangene Minute über 61 s) |
| 4 | [**Website Business Contacts**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) | **Live** | Lead Gen | `128 MB` | **`$1.50`** → **`$0.90`** pro 1.000 Websites mit Kontakt (Free → Gold; Funktionsadressen, Telefon, Social Links, keine Postfachprüfung) |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h) | **Live** | Ad Intel | `256 MB` | `$0.001` → `$0.0007` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper?fpr=fp2m8h) | **Live** | Social / KR | `256 MB` | `$0.002` → `$0.0014` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | **Live** | K-Beauty | `256 MB` | `$0.00099` → `$0.00079` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | **Live** | E-Commerce KR | `256 MB` | `$0.002`→`$0.0014` / `$0.007`→`$0.0055` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api?fpr=fp2m8h) | **Live** | Recruiting | `256 MB` | `$0.002` → `$0.0012` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api?fpr=fp2m8h) | **Live** | Creator / AI | `256 MB` | `$0.0025` → `$0.0015` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api?fpr=fp2m8h) | **Live** | Marketing | `256 MB` | `$0.012` → `$0.009` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor?fpr=fp2m8h) | **Live** | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` |
| 13 | [**TikTok Shop Products & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h) | **Live** | E-Commerce US | `256 MB` | `$0.003`→`$0.0024` |

**TikTok Shop und Google Trends Actors:**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) — US-Kategorie-Bestseller, Ranglisten und Absatzdynamik
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) — Top 50 Produkte je Shop, Bewertungen und Verkaufszahlen
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api?fpr=fp2m8h) — Zeitreihen, Breakout-Queries und regionale Nachfrage ohne Browser

---

## Schnellstart (Quickstart)

### 1. Claude Desktop & Cursor MCP + Published Tasks Tipp
- **Claude Desktop**: [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) übernehmen und `YOUR_APIFY_API_TOKEN` ersetzen.
- **Cursor**: [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) nach `.cursor/mcp.json` kopieren.
- **Published Tasks Tipp**: Verbinden Sie Ihren Client mit **`https://mcp.apify.com?tools=actors,docs,tasks`**, damit KI-Agenten vorkonfigurierte **Published Tasks** (verifizierte Beispiel-Presets) direkt aus dem Apify Store laden können.

### 2. n8n-Workflows, Clay & Technische Tutorials
- **9 n8n-Workflows** ([`n8n/README.md`](./n8n/README.md)): TikTok Shop US Best-Sellers Monitor, Google Ads Competitor Creative Diff, Kontakte von Firmenwebsites ins CRM, AEO+Similarweb GTM u.v.m.
- **Clay HTTP-API-Vorlagen** ([`clay/README.md`](./clay/README.md) & [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): Kopierfertige Spalten-Templates für `#4, #5, #9, #11, #13`.
- **Tutorials** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): Schritt-für-Schritt-Guides für TikTok Shop US, Google Ads Direct-RPC und Kontakte von Firmenwebsites.

### 3. Python CLI
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python run_sync_demo.py --actor contacts --domain stripe.com
```

---

## Individuelle B2B-Pipelines & Enterprise-Setup

Sie benötigen maßgeschneiderte Zero-Browser-Scraper, dedizierte Port-25-/Proxy-Pipelines oder Enterprise-Workflows in Clay und n8n?

- **Kontakt:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify Store:** [`https://apify.com/studio001`](https://apify.com/studio001?fpr=fp2m8h)
- **Lizenz:** [MIT License](./LICENSE)
