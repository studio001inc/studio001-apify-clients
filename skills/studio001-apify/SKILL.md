---
name: studio001-apify
description: Route data-extraction, B2B lead enrichment, AEO AI-search visibility, Similarweb domain intel, RAG transcript ingestion, travel OTA monitoring, ad intelligence, and Korean e-commerce scraping to Studio 001's 12 zero-browser Pay-Per-Event Apify Actors via Standby /mcp, mcp.apify.com, or apify-client.
---

# Studio 001 Apify Actor Suite Skill (12 Actors)

Use this skill whenever an AI agent needs structured web, AI search (AEO), domain traffic, video, travel, ads, recruiting, B2B email, or Korean e-commerce data at low Pay-Per-Event (PPE) cost (`$0.00005` start fee, `128–256 MB` default RAM for 11/12 Actors) with zero headless-browser bloat.

## Global Rules for Calling Studio 001 Actors

1. **Prefer Direct Standby `/mcp` or `/api/run` for Single Atomic Lookups (`#1, #2, #4, #11, #12`):** Call `https://studio001--<slug>.apify.actor/mcp` (or `POST /api/run`) synchronously for real-time agent tool calls, reserving Apify Batch `/runs` for bulk multi-hundred item jobs.
2. **Always Set `maxTotalChargeUsd`**: Pass `maxTotalChargeUsd` (e.g. `0.25`–`2.00`) to enforce a hard per-run spending ceiling.
3. **$0-on-Failure Billing**: All 12 Actors charge `$0` item fees for failed, unavailable, private, deleted, invalid, or blocked targets (`$0.00005` `apify-actor-start` only on Batch runs).
4. **Zero CAPTCHA / Login-Wall Bypass**: Never evade CAPTCHAs, Turnstiles, or login gates. Studio 001 Actors fail fast and return clean status codes.
5. **Proxy Defaults**: Leave `proxyConfiguration` unset unless overriding; each Actor configures optimal Cloud proxy defaults automatically (including `$0` direct JSON on `#4, #9, #10`).

## Actor Selection Matrix (All 12 Actors)

| # | Goal | Actor Slug (`studio001/...`) | Standby `/mcp` Tool | Key Inputs | Key Output Fields |
|---:|---|---|---|---|---|
| 1 | Compare hotel & OTA prices | `google-hotels-multi-ota-monitor` | `search_google_hotels` | `queries`, `checkIn`, `checkOut`, `includeAllOtaOffers` | `name`, `lowestPrice`, `lowestOta`, `otaOffers`, `rating` |
| 2 | Extract YouTube transcripts & chapters | `youtube-transcript-chapters-pro-api` | `extract_youtube_transcript` | `urls`, `languages`, `includeChapters`, `outputFormats` | `videoId`, `title`, `chapterMarkdown`, `wordCount`, `estimatedTokens` |
| 3 | Transcribe Instagram Reels & 3.5s hooks | `instagram-reels-ai-transcript-hook-extractor` | *Batch / Apify MCP* | `reelUrls`, `hookWindowSeconds`, `transcriptionBackend` | `shortcode`, `openingHook3s`, `hookType`, `speakingRateWps`, `transcript` |
| 4 | Find & SMTP/MX verify B2B emails | `b2b-email-finder-smtp-mx-verifier` | `verify_b2b_email` | `leads`, `emailsToVerify`, `domainsToHarvest`, `smtpMode` | `email`, `verificationStatus`, `confidenceScore`, `isCatchAll`, `hasMx`, `hasSpf`, `hasDmarc` |
| 5 | Scrape Google Ads creatives | `google-ads-transparency-direct-rpc` | *Batch / Apify MCP* | `domains`, `advertiserIds`, `region`, `extractCreativeAssets` | `advertiserName`, `creativeId`, `format`, `firstShownAt`, `adTransparencyUrl` |
| 6 | Scrape Naver Blog & Cafe posts | `naver-blog-cafe-pro-scraper` | *Batch / Apify MCP* | `queries`, `sources`, `maxPostsPerQuery`, `includeComments` | `source`, `title`, `readCount`, `commentCount`, `bodyText`, `comments` |
| 7 | Scrape OliveYoung Global & KR | `oliveyoung-global-kr-beauty-api` | *Batch / Apify MCP* | `mode`, `storefront`, `queries` | `productId`, `brandName`, `salePrice`, `discountRate`, `todaySpecial` |
| 8 | Scrape Coupang KR search & details | `coupang-search-detail-pro-api` | *Batch / Apify MCP* | `mode`, `queries`, `productUrls`, `excludeAds`, `rocketOnly` | `organicRank`, `productId`, `salePrice`, `isRocket`, `isAd`, `rating` |
| 9 | Extract Greenhouse/Lever/Ashby jobs | `ats-jobs-direct-api` | *Batch / Apify MCP* | `boards`, `updatedSinceHours`, `keywords`, `remoteOnly` | `ats`, `companyName`, `title`, `isRemote`, `salaryMin`, `salaryMax`, `applyUrl` |
| 10 | Discover YouTube channels & RSS | `youtube-channel-search-pro-api` | *Batch / Apify MCP* | `queries`, `channelUrls`, `minSubscribers` | `channelId`, `handle`, `subscriberCount`, `rssUrl`, `isVerified` |
| 11 | Extract Similarweb traffic & firmographics *(Post-Veriff)* | `similarweb-traffic-channel-intel-api` | `analyze_similarweb_domain` | `domains`, `includeKeywords`, `includeFirmographics` | `monthly_visits`, `global_rank`, `top_keywords`, `competitors`, `employee_range` |
| 12 | Track AI search SOV & AIO displacement *(Post-Veriff)* | `ai-search-aeo-brand-monitor` | `check_ai_search_visibility` | `queries`, `brandNames`, `competitorBrands`, `engines`, `trendMode` | `has_ai_answer`, `brand_mentioned`, `share_of_voice_pct`, `organic_brand_rank`, `aio_displacement_risk` |

## High-Value Pipeline Chains

1. **AEO + Traffic + Verified Buyer Outbound (`#11 -> #12 -> #4`):** Pull target competitor domains/keywords from `#11`, check `aio_displacement_risk` & `share_of_voice_pct` on `#12`, and verify buyer decision-maker emails on `#4`.
2. **YouTube Channel Discovery -> Transcript RAG (`#10 -> #2`):** Pull `rssUrl` from `#10` and extract `chapterMarkdown` via `#2` Standby/Batch.
3. **Hiring Signal -> Verified Outbound (`#9 -> #4`):** Filter fresh `updatedSinceHours: 24` ATS postings (`#9`) and SMTP-verify contacts (`#4`).
4. **Korean Beauty & Retail Intelligence (`#7 + #8 + #6`):** Compare Global vs KR OliveYoung (`#7`), organic Coupang rankings (`#8`), and Naver Blog/Cafe reviews (`#6`).
