# Studio 001: Production n8n Workflow Library (9 Templates)

Import-ready n8n workflows powered by Studio 001's Zero-Browser Pay-Per-Event Apify Actors (`$0.00005` start fee, `$0` charges on failed/invalid/empty targets, strict `maxTotalChargeUsd` spend caps).

---

## How to Import into n8n

1. Open your n8n workspace (**Workflows -> Add Workflow -> Import from File...**) and select any `.json` file from this folder (or import via CLI: `n8n import:workflow --input=<file>.json`).
2. Configure Apify authentication:
   - **TikTok Shop templates (`tiktok_shop_ai_ugc_product_feed_pipeline.json`, `tiktok_shop_us_bestsellers_monitor.json`):** Create an **HTTP Header Auth** credential in n8n (`Name: Authorization`, `Value: Bearer YOUR_APIFY_TOKEN` from Apify Console > Settings > API & Integrations) and select it in the Apify HTTP nodes (works on both n8n Cloud and self-hosted).
   - **Legacy / Self-Hosted Templates:** Set `$env.APIFY_TOKEN` / `$env.APIFY_API_TOKEN` in your n8n environment, or switch the HTTP Request node's auth header to your saved **HTTP Header Auth** credential.
3. Replace destination placeholders before activating:
   - `YOUR_SLACK_CHANNEL_ID` (Slack nodes)
   - `YOUR_NOTION_DATABASE_ID` (Notion nodes)
   - `YOUR_GOOGLE_SHEET_ID` (Google Sheets nodes)
   - `https://YOUR_CRM_WEBHOOK_URL/...` (CRM webhook nodes)
4. Validate all templates locally after any edit:
   ```bash
   python scripts/validate_n8n_templates.py
   node --test "tests/**/*.test.mjs"
   ```
   The Node tests run the Code, If and Switch logic of `tiktok_shop_ai_ugc_product_feed_pipeline.json` against fixture SKUs (no credentials needed).

---

## Workflow Catalog (9 Templates)

| Workflow JSON | Studio 001 Actors | Schedule / Trigger | Destination & Cost Highlight |
|---|---|---|---|
| [`tiktok_shop_ai_ugc_product_feed_pipeline.json`](./tiktok_shop_ai_ugc_product_feed_pipeline.json) | `#14` TikTok Shop Best Sellers (Fashion & Home) + `#15` Seller Storefront Health + OpenAI | Mon & Thu 8 AM + Manual | **36-node** compliant AI UGC product feed: blocks regulated skincare/supplements + validates high-res product images + storefront check -> OpenAI Vision QA (`mustKeep` details, overlay clutter, photographed angles) -> OpenAI 3-Asset Studio Shot Briefs (`Face Card + Background + Product`, `cameraMove`/`subjectAction`/`mustKeep`) + AIGC disclosure checklist -> `Production_Queue`/Slack `#ai-ugc-studio`, `Manual_Review` (incl. motions that reveal an angle no listing photo covers), `Archive` + batch summary + Error Trigger (`$0.25` total cap) |
| [`tiktok_shop_us_bestsellers_monitor.json`](./tiktok_shop_us_bestsellers_monitor.json) | `#14` TikTok Shop Best Sellers + `#15` Seller Storefront Audit + OpenAI | Daily 8 AM + Manual | **24-node** historical rank/price diff + seller catalog & rating audit + OpenAI UGC/margin brief -> `Winning_Products`/Slack, `Watchlist`, `Archive` + Error Trigger (`$0.40` total cap) |
| [`google_ads_transparency_competitor_spy.json`](./google_ads_transparency_competitor_spy.json) | `#5` Google Ads Direct-RPC | Weekly cron | Stateful weekly creative diff -> Notion DB + Slack (`$0.001`–`$0.0007`/ad) |
| [`website_contacts_crm.json`](./website_contacts_crm.json) | `#4` Website Business Contacts | POST Webhook (`{"domains": [...]}`) | Company websites in runs of 25 -> role emails, phones and social links -> CRM. `$0.0015` Free to `$0.0009` Gold per company website with a contact, `$0` without one (`$0.05` cap per run) |
| [`aeo_similarweb_gtm_enrichment.json`](./aeo_similarweb_gtm_enrichment.json) | `#11` Similarweb + `#12` AEO + `#4` Website Contacts | Weekly cron | Synchronous run API waterfall: traffic -> AI Overview risk -> company website contacts |
| [`ats_jobs_website_contacts_crm.json`](./ats_jobs_website_contacts_crm.json) | `#9` ATS Jobs + `#4` Website Contacts | Daily cron | Fresh Greenhouse/Lever/Ashby postings (`updatedSinceHours: 24`) -> website contacts of the hiring companies -> CRM |
| [`google_hotels_slack_monitor.json`](./google_hotels_slack_monitor.json) | `#1` Google Hotels Multi-OTA | Every 12h | Lowest OTA matrix comparison -> Slack deal alert |
| [`youtube_instagram_viral_notion.json`](./youtube_instagram_viral_notion.json) | `#2` YouTube + `#3` IG Reels | Manual trigger | Parallel chaptered RAG markdown + 3.5s opening hook -> Notion DB |
| [`korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./korean_ecommerce_coupang_oliveyoung_naver_monitor.json) | `#8` Coupang + `#7` OliveYoung + `#6` Naver | Daily cron | Merged Korean retail & beauty buzz digest -> Slack |

---

## Need a Custom n8n Enterprise Pipeline?

Contact [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com) for custom scrapers, private proxy setups, and multi-workspace n8n automation.
