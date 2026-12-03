# Studio 001 — Production n8n Workflow Library (9 Templates)

Import-ready n8n workflows powered by Studio 001's Zero-Browser Pay-Per-Event Apify Actors (`$0.00005` start fee, `$0` charges on failed/invalid/empty targets, strict `maxTotalChargeUsd` spend caps).

---

## How to Import into n8n

1. Open your n8n workspace (**Workflows -> Add Workflow -> Import from File...**) and select any `.json` file from this folder (or import via CLI: `n8n import:workflow --input=<file>.json`).
2. Set the required environment variable **`APIFY_API_TOKEN`** in n8n (e.g. Docker/`.env`: `APIFY_API_TOKEN=your_apify_token_here`).
   - *Compatibility note:* The 5 initial templates read `$env.APIFY_TOKEN`, and the 3 newest templates accept either `$env.APIFY_API_TOKEN` or `$env.APIFY_TOKEN`. Setting both or setting `APIFY_API_TOKEN` (and mapping `APIFY_TOKEN` if running the original 5 workflows) ensures all 8 workflows work out of the box—or switch the HTTP Request node's auth header/query parameter to a saved **n8n Credential**.
3. Replace destination placeholders before activating:
   - `YOUR_SLACK_CHANNEL_ID` (Slack nodes)
   - `YOUR_NOTION_DATABASE_ID` (Notion nodes)
   - `YOUR_GOOGLE_SHEET_ID` (Google Sheets nodes)
   - `https://YOUR_CRM_WEBHOOK_URL/...` (CRM webhook nodes)

---

## Workflow Catalog (9 Templates)

| Workflow JSON | Studio 001 Actors | Schedule / Trigger | Destination & Cost Highlight |
|---|---|---|---|
| [`yc_startup_techstack_ai_lead_scorer.json`](./yc_startup_techstack_ai_lead_scorer.json) | `#19` Y Combinator + `#18` Tech Stack/DNS/RDAP/llms.txt + OpenAI | Weekly cron | 16-node CRM dedup + live tech stack enrichment + OpenAI ICP scorer -> Hot Slack/CRM, Watchlist, Archive + Error Trigger (`$0.40` total cap) |
| [`tiktok_shop_us_bestsellers_monitor.json`](./tiktok_shop_us_bestsellers_monitor.json) | `#14` TikTok Shop Best Sellers | Daily cron | Google Sheets append + Slack Top Movers digest (`$0.25` cap) |
| [`google_ads_transparency_competitor_spy.json`](./google_ads_transparency_competitor_spy.json) | `#5` Google Ads Direct-RPC | Weekly cron | Stateful weekly creative diff -> Notion DB + Slack (`$0.001`–`$0.0007`/ad) |
| [`b2b_email_verify_crm_hygiene.json`](./b2b_email_verify_crm_hygiene.json) | `#4` B2B Email Finder & Verifier | POST Webhook | **`$0.49–$0.75/1K`** batch verify -> valid-only CRM sync (`$0` on invalid) |
| [`aeo_similarweb_gtm_enrichment.json`](./aeo_similarweb_gtm_enrichment.json) | `#11` Similarweb + `#12` AEO + `#4` Email | Weekly cron | Standby `/api/run` waterfall: traffic -> AI Overview risk -> verified buyer contacts |
| [`ats_jobs_b2b_email_crm.json`](./ats_jobs_b2b_email_crm.json) | `#9` ATS Jobs + `#4` B2B Email | Daily cron | Fresh Greenhouse/Lever/Ashby postings (`updatedSinceHours: 24`) -> CRM |
| [`google_hotels_slack_monitor.json`](./google_hotels_slack_monitor.json) | `#1` Google Hotels Multi-OTA | Every 12h | Lowest OTA matrix comparison -> Slack deal alert |
| [`youtube_instagram_viral_notion.json`](./youtube_instagram_viral_notion.json) | `#2` YouTube + `#3` IG Reels | Manual trigger | Parallel chaptered RAG markdown + 3.5s opening hook -> Notion DB |
| [`korean_ecommerce_coupang_oliveyoung_naver_monitor.json`](./korean_ecommerce_coupang_oliveyoung_naver_monitor.json) | `#8` Coupang + `#7` OliveYoung + `#6` Naver | Daily cron | Merged Korean retail & beauty buzz digest -> Slack |

---

## Need a Custom n8n Enterprise Pipeline?

Contact [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com) for custom scrapers, private proxy setups, and multi-workspace n8n automation.
