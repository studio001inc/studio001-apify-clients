---
name: studio001-apify
description: Route data-extraction, B2B lead enrichment, RAG transcript ingestion, travel OTA monitoring, ad intelligence, and Korean e-commerce scraping requests to Studio 001's 10 zero-browser Pay-Per-Event Apify Actors via Apify MCP (`mcp.apify.com`) or `apify-client`.
---

# Studio 001 Apify Actor Suite Skill

Use this skill whenever an AI agent needs structured web, video, travel, ads, recruiting, B2B email, or Korean e-commerce data at low Pay-Per-Event (PPE) cost with zero headless-browser overhead.

## Global Rules for Calling Studio 001 Actors

1. **Always set `maxTotalChargeUsd`** on automated or exploratory runs (e.g. `0.50`–`2.00`) to enforce a hard per-run spending limit.
2. **$0-on-Failure Billing**: All 10 Actors charge `$0` for failed, unavailable, private, deleted, or empty targets (only `apify-actor-start` `$0.001`–`$0.002` initializes the run).
3. **Zero CAPTCHA Bypass**: Never attempt to solve or evade CAPTCHAs/Turnstiles. Studio 001 Actors fail fast on anti-bot challenge gates and return structured status fields.
4. **Proxy Defaults**: Leave `proxyConfiguration` unset unless explicitly overriding; each Actor configures optimal Cloud proxy defaults automatically (including 0-proxy on direct JSON endpoints).

## Actor Selection Matrix

| User Goal | Actor Slug (`studio001/...`) | Key Input Fields | Key Output Fields |
|---|---|---|---|
| Compare hotel rates & OTA prices | `google-hotels-multi-ota-monitor` | `queries`, `checkIn`, `checkOut`, `includeAllOtaOffers`, `maxOtaEntitiesPerQuery` | `name`, `lowestPrice`, `lowestOta`, `otaOffers`, `rating`, `availabilityStatus` |
| Extract YouTube video transcripts + chapters | `youtube-transcript-chapters-pro-api` | `urls`, `languages`, `includeChapters`, `outputFormats` (`chapterMarkdown`, `plainText`, `srt`, `vtt`) | `videoId`, `title`, `chapterMarkdown`, `wordCount`, `estimatedTokens`, `extractionMethod` |
| Transcribe Instagram Reels & 3.5s hooks | `instagram-reels-ai-transcript-hook-extractor` | `reelUrls`, `hookWindowSeconds`, `transcriptionBackend`, `localWhisperModel` | `shortcode`, `hasSpeech`, `openingHook3s`, `hookType`, `speakingRateWps`, `transcript`, `segments`, `transcriptionBackend` |
| Find & SMTP/MX verify B2B emails | `b2b-email-finder-smtp-mx-verifier` | `leads`, `emailsToVerify`, `domainsToHarvest`, `smtpMode`, `crawlPublicPages` | `email`, `verificationStatus`, `confidenceScore`, `isCatchAll`, `mailProvider`, `hasMx`, `hasSpf`, `hasDmarc` |
| Scrape Google Ads creatives by domain/brand | `google-ads-transparency-direct-rpc` | `domains`, `advertiserIds`, `searchQueries`, `region`, `format`, `extractCreativeAssets` | `advertiserName`, `domain`, `creativeId`, `format`, `firstShownAt`, `lastShownAt`, `adTransparencyUrl` |
| Scrape Naver Blog & Naver Cafe posts/comments | `naver-blog-cafe-pro-scraper` | `queries`, `sources` (`["blog","cafe"]`), `maxPostsPerQuery`, `includeFullContent`, `includeComments` | `source`, `title`, `authorNickname`, `communityName`, `readCount`, `commentCount`, `bodyText`, `comments` |
| Scrape OliveYoung Global & KR K-Beauty | `oliveyoung-global-kr-beauty-api` | `mode` (`search` \| `best_sellers` \| `popular_keywords`), `storefront` (`global` \| `kr` \| `both`), `queries` | `productId`, `brandName`, `productName`, `salePrice`, `regularPrice`, `discountRate`, `rating`, `reviewCount`, `todaySpecial` |
| Scrape Coupang KR search & product details | `coupang-search-detail-pro-api` | `mode` (`search` \| `detail`), `queries`, `productUrls`, `sort`, `excludeAds`, `rocketOnly` | `organicRank`, `productId`, `productName`, `salePrice`, `discountRate`, `isRocket`, `isAd`, `rating`, `reviewCount` |
| Extract Greenhouse/Lever/Ashby jobs | `ats-jobs-direct-api` | `boards` (`greenhouse:slug`, `lever:slug`, `ashby:slug`), `updatedSinceHours`, `keywords`, `remoteOnly` | `ats`, `companyName`, `title`, `department`, `location`, `isRemote`, `salaryMin`, `salaryMax`, `applyUrl`, `postedAt` |
| Discover YouTube channels & RSS feeds | `youtube-channel-search-pro-api` | `queries`, `channelUrls`, `maxChannelsPerQuery`, `minSubscribers`, `language`, `country` | `channelId`, `handle`, `title`, `channelUrl`, `rssUrl`, `subscriberCount`, `videoCount`, `isVerified` |

## High-Value Pipeline Chains

### 1. YouTube Channel Discovery -> Transcript RAG (`#10` -> `#2`)
1. Run `studio001/youtube-channel-search-pro-api` with topic `queries` and `minSubscribers`.
2. Read `rssUrl` (`https://www.youtube.com/feeds/videos.xml?channel_id=...`) from matching channels to collect recent video URLs.
3. Pass those URLs to `studio001/youtube-transcript-chapters-pro-api` with `outputFormats: ["chapterMarkdown"]` and `includeSegments: false` for token-efficient RAG indexing.

### 2. Hiring Signal -> Verified Outbound Leads (`#9` -> `#4`)
1. Run `studio001/ats-jobs-direct-api` with target `boards` and `updatedSinceHours: 24` (or `168`).
2. Extract company domains from `applyUrl` / `companySlug` for companies actively hiring matching roles (`keywords`).
3. Run `studio001/b2b-email-finder-smtp-mx-verifier` using `domainsToHarvest` or `leads` with `smtpMode: "auto"` to obtain `valid` or `catch_all_found` emails (pay `$0` for invalid/bounced).

### 3. Korean Beauty & E-Commerce Intelligence (`#7` + `#8` + `#6`)
1. Run `studio001/oliveyoung-global-kr-beauty-api` (`storefront: "both"`, `mode: "best_sellers"` or `"search"`) for Global USD vs KR KRW pricing & `todaySpecial` flags.
2. Run `studio001/coupang-search-detail-pro-api` (`excludeAds: true`, `sort: "saleCountDesc"`) for organic Coupang KR rankings and `isRocket` delivery velocity.
3. Run `studio001/naver-blog-cafe-pro-scraper` (`sources: ["blog", "cafe"]`, `includeComments: true`) on matching product keywords to capture organic Korean consumer sentiment.

### 4. Competitor Creative + Funnel Intelligence (`#5` -> `#4`)
1. Run `studio001/google-ads-transparency-direct-rpc` on competitor `domains` (enable `extractCreativeAssets: true` for ad copy & YouTube creative URLs).
2. Feed extracted landing-page domains into `studio001/b2b-email-finder-smtp-mx-verifier` or `studio001/youtube-transcript-chapters-pro-api` for video ad script analysis.
