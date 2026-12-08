# How to Scrape TikTok Shop US Products, Sellers & Reviews Without a Headless Browser

<!-- Optional: append ?fpr=YOUR_ID to Apify links -->

Most TikTok Shop scrapers spin up heavy `2,048–4,096 MB` Playwright or Puppeteer Chromium containers for every run—burning Apify Compute Units (CUs), stalling on browser launches, and still charging you when pages return empty or hit a gate.

**Studio 001's [`tiktok-shop-products-sellers-api`](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h)** *(Wave-4, launching `2026-11-30`)* replaces headless Chromium with **zero-browser SSR HTTP/2 extraction** in **`256 MB` RAM**, complete with a live Standby `/mcp` + `/api/run` endpoint, `$0.00005` start fee, and `$0` item billing on failed or unavailable targets.

---

## Why Zero-Browser HTTP/2 Beats Headless Playwright on TikTok Shop US

| Metric | Legacy Browser Scrapers | Studio 001 `#13` TikTok Shop API |
|---|---|---|
| **Memory Footprint** | `2,048–4,096 MB` RAM | **`256 MB` RAM** (8–16x lighter) |
| **Transport** | Full Chromium DOM + JS hydration | **Direct SSR HTTP/2 JSON extraction** |
| **Coverage** | Slow single-page navigation | US categories, `/us/k/` search, SKUs, stock, `sold_count`, sellers & reviews |
| **Standby / MCP** | Batch cold-start only | **Live `/mcp` (`scrape_tiktok_shop`) & `/api/run`** |
| **Pricing (PPE)** | High CU burn + flat fees | **`$0.003` list / `$0.006` PDP** (Free), **`$0.0024` / `$0.0045`** (Gold), `$0` on failure |

*(Coming `2026-12-01` in Wave-5: dedicated [`tiktok-shop-best-sellers-scraper`](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) `#14` and [`tiktok-shop-seller-store-scraper`](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) `#15`.)*

---

## Quickstart 1: cURL via Standby `/api/run` or Batch Sync API

Call the warm Standby endpoint synchronously for low-latency agent/webhook lookups:

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST "https://studio001--tiktok-shop-products-sellers-api.apify.actor/api/run" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "search",
    "queries": ["skincare serum", "led face mask"],
    "region": "US",
    "maxProductsPerQuery": 20,
    "includeSellerInfo": true,
    "maxTotalChargeUsd": 0.25
  }'
```

Or pull a flat JSON dataset directly for bulk analytics, Clay HTTP API columns, or n8n:

```bash
curl -X POST "https://api.apify.com/v2/acts/studio001~tiktok-shop-products-sellers-api/run-sync-get-dataset-items?token=${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "search",
    "queries": ["protein powder"],
    "region": "US",
    "maxProductsPerQuery": 25,
    "maxTotalChargeUsd": 0.25
  }'
```

Always include `maxTotalChargeUsd` to enforce a hard dollar cap per run.

---

## Quickstart 2: Python Client (`apify-client`)

```python
import os
from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run = client.actor("studio001/tiktok-shop-products-sellers-api").call(
    run_input={
        "mode": "search",
        "queries": ["korean sunscreen", "lip stain"],
        "region": "US",
        "maxProductsPerQuery": 20,
        "includeSellerInfo": True,
        "maxTotalChargeUsd": 0.50,
    }
)

items = client.dataset(run["defaultDatasetId"]).list_items().items
for item in sorted(items, key=lambda x: x.get("sold_count", 0), reverse=True)[:10]:
    print(f"{item.get('title')} | ${item.get('price')} | Sold: {item.get('sold_count')} | Seller: {item.get('seller_name')}")
```

---

## Quickstart 3: Connect Claude Desktop, Cursor, n8n & Clay

- **AI Agents (MCP Hub + Published Tasks):** Point Claude Desktop or Cursor to `https://mcp.apify.com?tools=actors,docs,tasks` (see [`mcp/claude_desktop_config.json`](../../mcp/claude_desktop_config.json)) or directly to `https://studio001--tiktok-shop-products-sellers-api.apify.actor/mcp` (`scrape_tiktok_shop`). Including `tasks` lets your agent load pre-configured **Published Tasks** directly from the Store page.
- **n8n Automation:** Import [`n8n/tiktok_shop_us_bestsellers_monitor.json`](../../n8n/tiktok_shop_us_bestsellers_monitor.json) to log daily TikTok Shop US Top Movers into Google Sheets and trigger Slack alerts.
- **Clay Enrichment:** Copy the `#13` template in [`clay/README.md`](../../clay/README.md) to enrich e-commerce brand tables with live US TikTok Shop sales velocity and seller metrics.

---

## Want Zero-Code Daily Competitor Price & New-Product Alerts?

If you just want automated daily emails, Slack/Discord pings, or a zero-auth MCP server for US TikTok Shop competitor price drops, promo-badge swaps, and 0-sold new listings (with timestamps and direct TikTok links, free for up to 3 shops), check out **[Elsinore](https://elsinore.app/?ref=apify_gh)** and its open-source **[`elsinore-tiktok-shop-alerts`](https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts)** MCP / Google Sheets / n8n toolkit.

---

## Need Custom TikTok Shop or E-Commerce Pipelines?

Building a private brand tracker, multi-marketplace SKU monitor, or custom n8n/Clay data pipeline? Reach out to [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com).
