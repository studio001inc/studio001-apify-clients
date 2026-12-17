# Spy on Competitor Google Ads Creatives with Direct Internal RPC (256 MB vs 4 GB Playwright)

<!-- Optional: append ?fpr=YOUR_ID to Apify links -->

Tracking competitor ad copy, A/B variations, image banners, and YouTube video ads on Google Ads Transparency Center usually means fighting fragile Angular/DOM selectors inside a **`4,096 MB` headless Chromium browser**—slow cold starts, heavy memory overhead, and broken runs whenever Google updates class names.

**Studio 001's [`google-ads-transparency-direct-rpc`](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h)** bypasses headless browsers completely by speaking directly to Google's internal `/anji/_/rpc/` endpoints (`SearchService/SearchSuggestions`, `SearchService/SearchCreatives`, and `LookupService/GetCreativeById`) in **`256 MB` RAM**.

---

## Direct-RPC Architecture vs Headless Browser Scrapers

| Capability | Playwright / Puppeteer Scrapers | Studio 001 `#5` Direct-RPC |
|---|---|---|
| **RAM Footprint** | `2,048–4,096 MB` | **`256 MB`** (up to 16x lower) |
| **Protocol** | Browser DOM scraping | Direct `/anji/_/rpc/` HTTP/2 JSON + `content.js` asset decoding |
| **Input Flexibility** | Exact advertiser URL required | Raw `domains` (auto-sanitized), `advertiserIds` (`AR...`), or plain `searchQueries` |
| **Creative Assets** | Often misses nested variations | Extracts `imageUrls`, `youtubeVideoIds`, `youtubeVideoUrls`, `textSnippets`, `landingUrls` |
| **Cost Control** | Flat rental / high CU burn | **`$0.001` Free / `$0.0007` Gold** per ad (`$0` on empty/challenge targets) + `maxTotalChargeUsd` |

---

## Input & Output Example (Direct-RPC + Asset Decoding)

Pass domains (even messy pasted URLs like `https://www.Airbnb.com/rooms?x=1` are auto-sanitized), verified `AR...` advertiser IDs, or brand names (`searchQueries`):

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST "https://api.apify.com/v2/acts/studio001~google-ads-transparency-direct-rpc/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "domains": ["shopify.com", "wix.com"],
    "region": "US",
    "format": "ALL",
    "maxAdsPerTarget": 25,
    "includeCreativeDetails": true,
    "extractCreativeAssets": true,
    "maxTotalChargeUsd": 0.25
  }'
```

### Sample Output Record

```json
{
  "target": "airbnb.com",
  "advertiserId": "AR01625195283841286145",
  "advertiserName": "Airbnb, Inc.",
  "domain": "airbnb.com",
  "creativeId": "CR12345678901234567890",
  "format": "IMAGE",
  "region": "US",
  "firstShownAt": "2024-03-10",
  "lastShownAt": "2026-11-28",
  "adTransparencyUrl": "https://adstransparency.google.com/advertiser/AR01625195283841286145/creative/CR12345678901234567890?region=us",
  "variationCount": 3,
  "assets": {
    "imageUrls": ["https://tpc.googlesyndication.com/simgad/1234567890123456789"],
    "youtubeVideoIds": [],
    "youtubeVideoUrls": [],
    "textSnippets": ["Book unique stays around the world", "Explore Airbnb"],
    "landingUrls": ["https://www.airbnb.com/"]
  }
}
```

> **Zero-Charge Failure Protection:** If a domain has no active ads or encounters an upstream rate-limit challenge, the Actor exits politely and charges **`$0`** for item events.

---

## Automate Weekly Creative Diffs in n8n, Clay & MCP

1. **n8n Weekly Competitor Spy:** Import [`n8n/google_ads_transparency_competitor_spy.json`](../../n8n/google_ads_transparency_competitor_spy.json). It polls your competitor domains weekly, diffs newly discovered `creativeId`s via n8n workflow state, archives creatives into Notion, and pushes a formatted Slack alert.
2. **Clay Account Enrichment:** Use the `#5` HTTP API snippet in [`clay/README.md`](../../clay/README.md) to append active ad counts, copy hooks, and landing pages directly onto target prospect rows.
3. **Claude / Cursor MCP:** Connect via `https://mcp.apify.com?tools=actors,docs,tasks` (to discover **Published Tasks** presets automatically) or load only this Actor with `https://mcp.apify.com?tools=studio001/google-ads-transparency-direct-rpc` (tool `studio001--google-ads-transparency-direct-rpc`).

---

## Custom Ad Intelligence Pipelines

Need multi-region creative monitoring across Google, YouTube, and TikTok or custom Clay/n8n alerts? Contact [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com).
