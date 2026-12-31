# Spy on Competitor Google Ads Creatives with Direct Internal RPC

<!-- Optional: append ?fpr=YOUR_ID to Apify links -->

**Studio 001's [`google-ads-transparency-direct-rpc`](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h)** collects competitor ad copy, image banners, and YouTube video ads from Google Ads Transparency Center. It calls the `/anji/_/rpc/` endpoints behind the site (`SearchService/SearchSuggestions`, `SearchService/SearchCreatives`, and `LookupService/GetCreativeById`) and does not start a headless browser.

---

## What the Actor Returns and What It Costs

| | `google-ads-transparency-direct-rpc` |
|---|---|
| **Targets** | Raw `domains` (auto-sanitized), `advertiserIds` (`AR...`), or plain `searchQueries` |
| **Creative assets** | `imageUrls`, `youtubeVideoIds`, `youtubeVideoUrls`, `textSnippets`, `landingUrls` |
| **Price per ad** | **`$0.001`** (Free) to **`$0.0007`** (Gold), `$0` on empty or challenged targets |
| **Creative assets, when `extractCreativeAssets` is on** | `$0.002` (Free) to `$0.0014` (Gold) more per decoded creative |
| **Run start** | `$0.00005` |
| **Spending cap** | `maxTotalChargeUsd` |
| **Memory** | `256 MB` |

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
