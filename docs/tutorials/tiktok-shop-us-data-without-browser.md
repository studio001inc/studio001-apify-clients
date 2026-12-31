# How to Scrape TikTok Shop US Products & Sellers Without a Headless Browser

<!-- Optional: append ?fpr=YOUR_ID to Apify links -->

**Studio 001's [`tiktok-shop-products-sellers-api`](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h)** reads TikTok Shop US pages over HTTP/2 and does not start a headless browser. It works in MCP clients through `mcp.apify.com` and from Apify's synchronous run API, and bills a `$0.00005` start fee with `$0` item charges on failed or unavailable targets.

---

## What the Actor Returns and What It Costs

| | `tiktok-shop-products-sellers-api` |
|---|---|
| **Targets** | US categories, `/us/k/` search keywords, and seller stores |
| **Each row** | Title, price range, `sold_count`, ratings, and seller |
| **Not available right now** | Product pages with SKU stock |
| **Price** | **`$0.003`** (Free) to **`$0.0024`** (Gold) per listed product, `$0` on failure |
| **Run start** | `$0.00005` |
| **Memory** | `256 MB` |

*(Also on the Store: [`tiktok-shop-best-sellers-scraper`](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) for category best-seller ranks and [`tiktok-shop-seller-store-scraper`](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) for each store's top 50 products.)*

---

## Quickstart 1: cURL with the Synchronous Run API

`run-sync-get-dataset-items` starts a run, waits for it to finish (up to 300 seconds) and returns the run's dataset items as one flat JSON array, so the same call works for agent and webhook lookups, Clay HTTP API columns and n8n:

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST "https://api.apify.com/v2/acts/studio001~tiktok-shop-products-sellers-api/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "mode": "keyword",
    "queries": ["skincare serum", "led face mask"],
    "maxProductsPerTarget": 20,
    "maxTotalChargeUsd": 0.25
  }'
```

Runs longer than 300 seconds belong on the asynchronous run endpoint (`POST https://api.apify.com/v2/acts/studio001~tiktok-shop-products-sellers-api/runs`).

Always include `maxTotalChargeUsd` to enforce a hard dollar cap per run.

---

## Quickstart 2: Python Client (`apify-client`)

```python
# apify-client 3.x: call() returns a Run object (2.x returned a dict keyed "defaultDatasetId")
import os
from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

run = client.actor("studio001/tiktok-shop-products-sellers-api").call(
    run_input={
        "mode": "keyword",
        "queries": ["korean sunscreen", "lip stain"],
        "maxProductsPerTarget": 20,
        "maxTotalChargeUsd": 0.50,
    }
)

items = client.dataset(run.default_dataset_id).list_items().items
products = [x for x in items if x.get("status") == "ok"]
for item in sorted(products, key=lambda x: x.get("sold_count") or 0, reverse=True)[:10]:
    print(f"{item.get('title')} | ${item.get('sale_price')} | Sold: {item.get('sold_count')} | Seller: {item.get('shop_name')}")
```

---

## Quickstart 3: Connect Claude Desktop, Cursor, n8n & Clay

- **AI Agents (MCP Hub + Published Tasks):** Point Claude Desktop or Cursor to `https://mcp.apify.com?tools=actors,docs,tasks` (see [`mcp/claude_desktop_config.json`](../../mcp/claude_desktop_config.json)) or load only this Actor with `https://mcp.apify.com?tools=studio001/tiktok-shop-products-sellers-api` (tool `studio001--tiktok-shop-products-sellers-api`). Including `tasks` lets your agent load pre-configured **Published Tasks** directly from the Store page.
- **n8n Automation:** Import [`n8n/tiktok_shop_us_bestsellers_monitor.json`](../../n8n/tiktok_shop_us_bestsellers_monitor.json) to log daily TikTok Shop US Top Movers into Google Sheets and trigger Slack alerts.
- **Clay Enrichment:** Copy the `#13` template in [`clay/README.md`](../../clay/README.md) to enrich e-commerce brand tables with live US TikTok Shop sales velocity and seller metrics.

---

## Want Zero-Code Daily Competitor Price & New-Product Alerts?

If you just want automated daily emails, Slack/Discord pings, or a zero-auth MCP server for US TikTok Shop competitor price drops, promo-badge swaps, and 0-sold new listings (with timestamps and direct TikTok links, free for up to 3 shops), check out **[Elsinore](https://elsinore.app/?ref=apify_gh)** and its open-source **[`elsinore-tiktok-shop-alerts`](https://github.com/yeongjunyoo/elsinore-tiktok-shop-alerts)** MCP / Google Sheets / n8n toolkit.

---

## Need Custom TikTok Shop or E-Commerce Pipelines?

Building a private brand tracker, multi-marketplace SKU monitor, or custom n8n/Clay data pipeline? Reach out to [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com).
