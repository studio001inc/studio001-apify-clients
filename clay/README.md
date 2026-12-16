# Studio 001 — Clay HTTP API Enrichment Pack (`#4, #5, #9, #11, #13`)

Copy-paste **Clay HTTP API** column request templates powered by **your own Apify account** and Studio 001's **$0-on-failure Pay-Per-Event (PPE)** APIs (`$0.00005` actor-start fee, hard `maxTotalChargeUsd` caps).

> See also: [`clay_enrichment_waterfalls.md`](./clay_enrichment_waterfalls.md) for multi-column GTM waterfalls (`#11 Similarweb -> #12 AEO -> #4 Email`) and native **Run Apify Actor** column setups.

---

## How to Configure Clay HTTP API Columns

For every Actor below you have **two identical-payload HTTP choices**:

1. **Apify Sync Dataset Endpoint (No Headers Needed):**
   - **Method:** `POST`
   - **Endpoint:** `https://api.apify.com/v2/acts/studio001~<slug>/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
   - **Response shape:** JSON array `[{ ... }]` -> map output fields via `0.<field>`.
2. **Studio 001 Standby REST Endpoint (Warm Container, Lowest Latency):**
   - **Method:** `POST`
   - **Endpoint:** `https://studio001--<slug>.apify.actor/api/run`
   - **Headers:** `Authorization: Bearer {{APIFY_TOKEN}}` and `Content-Type: application/json`
   - **Response shape:** `{ "items": [{ ... }] }` -> map output fields via `items.0.<field>`.

Store your Apify token in Clay's workspace/column variable `{{APIFY_TOKEN}}` (or paste into Clay HTTP Auth Secrets — never commit real tokens).

---

## 1. `#4` Email Validator & B2B Email Finder (`$0` per result without your own SMTP relay)

Checks syntax, disposable domains and MX/SPF/DMARC. Apify blocks outbound port 25 and Studio 001 runs no SMTP relay, so an address on a domain that accepts mail returns `mx_valid_smtp_unchecked` with `smtpChecked: false`, at `$0`. Only `valid` or `catch_all_found` results confirmed through your own `smtpRelayUrl` are billed (`$0.00075` Free/Bronze → `$0.00049` Gold+).

- **Batch Sync Endpoint:** `https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
- **Standby Endpoint:** `https://studio001--b2b-email-finder-smtp-mx-verifier.apify.actor/api/run`
- **Body (Check Existing Email Column):**
```json
{
  "emailsToVerify": ["{{Work Email}}"],
  "smtpMode": "auto",
  "maxTotalChargeUsd": 0.05
}
```
- **Body (Suggest from Name & Domain):**
```json
{
  "leads": [
    {
      "firstName": "{{First Name}}",
      "lastName": "{{Last Name}}",
      "domain": "{{Company Domain}}"
    }
  ],
  "smtpMode": "auto",
  "maxPatternsPerLead": 8,
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `email`, `verificationStatus` (`mx_valid_smtp_unchecked` without a relay; `valid` / `catch_all_found` only with your own relay), `smtpChecked`, `confidenceScore`, `mailProvider`, `hasMx`, `hasSpf`, `hasDmarc`. Without a relay, a lead row holds the likeliest address pattern, not a confirmed mailbox.

---

## 2. `#5` Google Ads Transparency Direct-RPC (`$0.0007–$0.001`/Ad)

Pull competitor active creatives, copy snippets, video links, and landing pages without Chromium (`256 MB` RAM).

- **Batch Sync Endpoint:** `https://api.apify.com/v2/acts/studio001~google-ads-transparency-direct-rpc/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
- **Standby Endpoint:** `https://studio001--google-ads-transparency-direct-rpc.apify.actor/api/run`
- **Body:**
```json
{
  "domains": ["{{Company Domain}}"],
  "region": "US",
  "format": "ALL",
  "maxAdsPerTarget": 10,
  "includeCreativeDetails": true,
  "extractCreativeAssets": true,
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `advertiserName`, `advertiserId`, `creativeId`, `format`, `firstShownAt`, `lastShownAt`, `variationCount`, `adTransparencyUrl`, `assets.textSnippets`, `assets.landingUrls`, `assets.imageUrls`, `assets.youtubeVideoUrls`.

---

## 3. `#9` ATS Jobs Direct API — Greenhouse, Lever & Ashby (`$0.0012–$0.002`/Job, `$0` Proxy)

Detect live hiring intent, open roles, and parsed salary bands directly from official ATS JSON boards.

- **Batch Sync Endpoint:** `https://api.apify.com/v2/acts/studio001~ats-jobs-direct-api/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
- **Standby Endpoint:** `https://studio001--ats-jobs-direct-api.apify.actor/api/run`
- **Body:**
```json
{
  "boards": ["{{ATS Board e.g. greenhouse:stripe}}"],
  "maxJobsPerBoard": 10,
  "includeDescription": false,
  "updatedSinceHours": 168,
  "keywords": ["AI", "Engineering", "Growth"],
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `ats`, `companyName`, `title`, `location`, `isRemote`, `salaryMin`, `salaryMax`, `publishedAt`, `applyUrl`.

---

## 4. `#11` Similarweb Traffic & Channel Intel API *(Wave-4 Launch `2026-11-30`)*

Enrich target domains with 40+ traffic, channel split, top keyword, competitor, and firmographic fields (`$0.009–$0.012`/valid domain).

- **Batch Sync Endpoint:** `https://api.apify.com/v2/acts/studio001~similarweb-traffic-channel-intel-api/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
- **Standby Endpoint:** `https://studio001--similarweb-traffic-channel-intel-api.apify.actor/api/run`
- **Body:**
```json
{
  "domains": ["{{Company Domain}}"],
  "includeKeywords": true,
  "includeCountries": true,
  "includeCompetitors": true,
  "includeFirmographics": true,
  "minMonthlyVisits": 10000,
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `monthly_visits`, `mom_growth_pct`, `global_rank`, `primary_traffic_channel`, `organic_search_share_pct`, `paid_search_share_pct`, `top_keywords`, `competitors`, `employee_range`, `annual_revenue_range`.

---

## 5. `#13` TikTok Shop Products, Reviews & Sellers API *(Wave-4 Launch `2026-11-30`)*

Enrich e-commerce prospect tables or product catalogs with US TikTok Shop search matches, SKU pricing, `sold_count`, ratings, and merchant info (`$0.0024–$0.003`/list item, `$0.0045–$0.006`/PDP). *(Wave-5 `#14` Best Sellers & `#15` Seller Store launch `2026-12-01`.)*

- **Batch Sync Endpoint:** `https://api.apify.com/v2/acts/studio001~tiktok-shop-products-sellers-api/run-sync-get-dataset-items?token={{APIFY_TOKEN}}`
- **Standby Endpoint:** `https://studio001--tiktok-shop-products-sellers-api.apify.actor/api/run`
- **Body:**
```json
{
  "mode": "search",
  "queries": ["{{Product Keyword or Brand}}"],
  "region": "US",
  "maxProductsPerQuery": 10,
  "includeSellerInfo": true,
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `product_id`, `title`, `price`, `sold_count`, `rating`, `review_count`, `seller_name`, `product_url`.

---

## Custom Clay Columns & Enterprise Pipelines

Need bespoke enrichment columns, custom proxy routing, or dedicated high-volume Clay-to-CRM pipelines? Contact [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com).
