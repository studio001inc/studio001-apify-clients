---
name: studio001-apify
description: Route data-extraction, company website contacts (role emails, phones, social links), TikTok Shop US commerce, AEO AI-search visibility, Similarweb domain intel, RAG transcript ingestion, travel OTA monitoring, ad intelligence, and Korean e-commerce scraping to Studio 001's 13 Live/Wave-4 + Wave-5 zero-browser Pay-Per-Event Apify Actors via mcp.apify.com (?tools=studio001/<slug> or actors,docs,tasks), the run-sync-get-dataset-items API, or apify-client.
---

# Studio 001 Apify Actor Suite Skill (13 Live/Wave-4 + Wave-5 Suites)

Use this skill whenever an AI agent needs structured web, e-commerce (TikTok Shop, Coupang, OliveYoung), AI search (AEO), domain traffic, video, travel, ads, recruiting, company website contacts, or trend intelligence at low Pay-Per-Event (PPE) cost (`$0.00005` start fee, `128–256 MB` default RAM for 12/13 Actors) with zero headless-browser bloat.

## Global Rules for Calling Studio 001 Actors

1. **Use `mcp.apify.com` or the Synchronous Run API for Single Lookups:** MCP clients load one Actor with `https://mcp.apify.com?tools=studio001/<slug>` (tool `studio001--<slug>`). HTTP clients call `POST https://api.apify.com/v2/acts/studio001~<slug>/run-sync-get-dataset-items` with `Authorization: Bearer <APIFY_TOKEN>`, which returns the dataset items when the run finishes (up to 300 seconds). Use the asynchronous `/runs` endpoint for longer bulk jobs.
2. **Discover Published Tasks via MCP Hub (`https://mcp.apify.com?tools=actors,docs,tasks`):** Always include `tasks` in `mcp.apify.com` when running via Apify Hub so you can inspect verified **Published Tasks** presets before constructing custom inputs.
3. **Always Set `maxTotalChargeUsd`**: Pass `maxTotalChargeUsd` (e.g. `0.25`–`2.00`) to enforce a hard per-run spending ceiling.
4. **$0-on-Failure Billing**: All Studio 001 Actors charge `$0` item fees for failed, unavailable, private, deleted, invalid, or blocked targets (`$0.00005` `apify-actor-start` per run, `$0` on `#4`). `#4` bills `$0.0015` (Free) to `$0.0009` (Gold) once per company website with a role email, official phone or company social link, even when the mailbox is unchecked. It returns no personal emails and does not check whether a mailbox exists. Send about 25 websites per run: rows are written at the end and the default timeout is 300 seconds.
5. **Zero CAPTCHA / Login-Wall Bypass**: Never evade CAPTCHAs, Turnstiles, or login gates. Studio 001 Actors fail fast and return clean status codes.
6. **Proxy Defaults**: Leave `proxyConfiguration` unset unless overriding; each Actor configures optimal Cloud proxy defaults automatically (including `$0` direct JSON on `#4, #9, #10`).

## Actor Selection Matrix (Wave 1–4: Actors #1–#13)

| # | Goal | Actor Slug (`studio001/...`) | Rollout | MCP Tool (`mcp.apify.com`) | Key Inputs | Key Output Fields |
|---:|---|---|---|---|---|---|
| 1 | Compare hotel & OTA prices | `google-hotels-multi-ota-monitor` | Live | `studio001--google-hotels-multi-ota-monitor` | `queries`, `checkIn`, `checkOut`, `includeAllOtaOffers` | `name`, `lowestPrice`, `lowestOta`, `otaOffers`, `rating` |
| 2 | Extract YouTube transcripts & chapters | `youtube-transcript-chapters-pro-api` | Live | `studio001--youtube-transcript-chapters-pro-api` | `urls`, `languages`, `includeChapters`, `outputFormats` | `videoId`, `title`, `chapterMarkdown`, `wordCount`, `estimatedTokens` |
| 3 | Transcribe Instagram Reels & 3.5s hooks | `instagram-reels-ai-transcript-hook-extractor` | Live | `studio001--instagram-reels-ai-transcript-hook-extractor` | `reelUrls`, `hookWindowSeconds`, `transcriptionBackend` | `shortcode`, `openingHook3s`, `hookType`, `speakingRateWps`, `transcript` |
| 4 | Collect role emails, phones and social links from company websites (no personal emails, no mailbox check) | `b2b-email-finder-smtp-mx-verifier` | Live | `studio001--b2b-email-finder-smtp-mx-verifier` | `domainsToHarvest`, `inputDatasetId`, `datasetItems`, `emailsToVerify` (role addresses only) | `domain`, `businessEmails`, `phones`, `socialLinks`, `verificationStatus`, `hasMx`, `hasSpf`, `hasDmarc` |
| 5 | Scrape Google Ads creatives via Direct-RPC | `google-ads-transparency-direct-rpc` | Live | `studio001--google-ads-transparency-direct-rpc` | `domains`, `advertiserIds`, `searchQueries`, `region`, `extractCreativeAssets` | `advertiserName`, `creativeId`, `format`, `firstShownAt`, `adTransparencyUrl`, `assets` |
| 6 | Scrape Naver Blog & Cafe posts | `naver-blog-cafe-pro-scraper` | Live | `studio001--naver-blog-cafe-pro-scraper` | `queries`, `sources`, `maxPostsPerQuery`, `includeComments` | `source`, `title`, `readCount`, `commentCount`, `bodyText`, `comments` |
| 7 | Scrape OliveYoung Global & KR | `oliveyoung-global-kr-beauty-api` | Live | `studio001--oliveyoung-global-kr-beauty-api` | `mode`, `storefront`, `queries` | `productId`, `brandName`, `salePrice`, `discountRate`, `todaySpecial` |
| 8 | Scrape Coupang KR search & details | `coupang-search-detail-pro-api` | Live | `studio001--coupang-search-detail-pro-api` | `mode`, `queries`, `productUrls`, `excludeAds`, `rocketOnly` | `organicRank`, `productId`, `salePrice`, `isRocket`, `isAd`, `rating` |
| 9 | Extract Greenhouse/Lever/Ashby jobs | `ats-jobs-direct-api` | Live | `studio001--ats-jobs-direct-api` | `boards`, `updatedSinceHours`, `keywords`, `remoteOnly` | `ats`, `companyName`, `title`, `isRemote`, `salaryMin`, `salaryMax`, `applyUrl` |
| 10 | Discover YouTube channels & RSS | `youtube-channel-search-pro-api` | Live | `studio001--youtube-channel-search-pro-api` | `queries`, `channelUrls`, `minSubscribers` | `channelId`, `handle`, `subscriberCount`, `rssUrl`, `isVerified` |
| 11 | Extract Similarweb traffic & firmographics | `similarweb-traffic-channel-intel-api` | Live | `studio001--similarweb-traffic-channel-intel-api` | `domains`, `includeKeywords`, `includeFirmographics` | `monthly_visits`, `global_rank`, `top_keywords`, `competitors`, `employee_range` |
| 12 | Track AI search SOV & AIO displacement | `ai-search-aeo-brand-monitor` | Live | `studio001--ai-search-aeo-brand-monitor` | `queries`, `brandNames`, `competitorBrands`, `engines`, `trendMode` | `has_ai_answer`, `brand_mentioned`, `share_of_voice_pct`, `organic_brand_rank`, `aio_displacement_risk` |
| 13 | Scrape TikTok Shop US products & sellers | `tiktok-shop-products-sellers-api` | Live | `studio001--tiktok-shop-products-sellers-api` | `mode`, `queries`, `categoryUrls`, `maxProductsPerTarget` | `product_id`, `title`, `sale_price`, `sold_count`, `rating`, `shop_name` |

## TikTok Shop & Google Trends Actors

| # | Goal | Actor Slug (`studio001/...`) | Store URL |
|---:|---|---|---|
| 14 | Track US TikTok Shop category best sellers & rank velocity | `tiktok-shop-best-sellers-scraper` | `https://apify.com/studio001/tiktok-shop-best-sellers-scraper` |
| 15 | Audit TikTok Shop merchant storefronts (top 50 products) | `tiktok-shop-seller-store-scraper` | `https://apify.com/studio001/tiktok-shop-seller-store-scraper` |
| 16 | Pull zero-browser Google Trends interest & breakout queries | `google-trends-keyword-intel-api` | `https://apify.com/studio001/google-trends-keyword-intel-api` |

## High-Value Pipeline Chains & Templates

1. **AEO + Traffic + Website Contacts (`#11 -> #12 -> #4`):** Pull target competitor domains/keywords from `#11`, check `aio_displacement_risk` & `share_of_voice_pct` on `#12`, and collect each company's published contacts on `#4` ([`n8n/aeo_similarweb_gtm_enrichment.json`](../../n8n/aeo_similarweb_gtm_enrichment.json)).
2. **Hiring Signal -> Website Contacts (`#9 -> #4`):** Filter fresh `updatedSinceHours: 24` ATS postings (`#9`) and collect the hiring companies' website contacts (`#4`) ([`n8n/ats_jobs_website_contacts_crm.json`](../../n8n/ats_jobs_website_contacts_crm.json)).
3. **Company Websites -> CRM (`#4`):** Send a list of company websites in runs of 25 and write the ones with a contact to a CRM ([`n8n/website_contacts_crm.json`](../../n8n/website_contacts_crm.json)).
4. **Google Ads Competitor Creative Diff (`#5`):** Weekly direct-RPC creative asset spy into Notion + Slack ([`n8n/google_ads_transparency_competitor_spy.json`](../../n8n/google_ads_transparency_competitor_spy.json)).
5. **TikTok Shop US Movers (`#13` / `#14`):** Track US category momentum into Google Sheets + Slack ([`n8n/tiktok_shop_us_bestsellers_monitor.json`](../../n8n/tiktok_shop_us_bestsellers_monitor.json)).
6. **YouTube Channel Discovery -> Transcript RAG (`#10 -> #2`):** Pull `rssUrl` from `#10` and extract `chapterMarkdown` via `#2`.
7. **Korean Beauty & Retail Intelligence (`#7 + #8 + #6`):** Compare Global vs KR OliveYoung (`#7`), organic Coupang rankings (`#8`), and Naver Blog/Cafe reviews (`#6`).

## Custom B2B Pipelines & Enterprise Support

For custom scrapers, private Port-25 / proxy pipelines, or enterprise Clay/n8n setups, contact `studio001.kr@gmail.com`.
