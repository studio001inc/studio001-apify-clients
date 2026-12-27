# Studio 001 — Clay HTTP API Enrichment Pack (`#4, #5, #9, #11, #13`)

Copy-paste **Clay HTTP API** column request templates powered by **your own Apify account** and Studio 001's **$0-on-failure Pay-Per-Event (PPE)** APIs (`$0.00005` actor-start fee, hard `maxTotalChargeUsd` caps).

> See also: [`clay_enrichment_waterfalls.md`](./clay_enrichment_waterfalls.md) for multi-column GTM waterfalls (`#11 Similarweb -> #12 AEO -> #4 Website Contacts`) and native **Run Apify Actor** column setups.

---

## How to Configure Clay HTTP API Columns

Every Actor below uses the same Apify endpoint:

- **Method:** `POST`
- **Endpoint:** `https://api.apify.com/v2/acts/studio001~<slug>/run-sync-get-dataset-items`
- **Headers:** `Authorization: Bearer {{APIFY_TOKEN}}` and `Content-Type: application/json`
- **Response shape:** JSON array `[{ ... }]` -> map output fields via `0.<field>`.

Apify starts a normal run, waits for it to finish (up to 300 seconds) and returns the run's dataset items in the same response.

Store your Apify token in Clay's workspace/column variable `{{APIFY_TOKEN}}` (or paste into Clay HTTP Auth Secrets — never commit real tokens).

---

## 1. `#4` Website Business Contacts (`$0.0009–$0.0015` per company website with a contact)

Reads the company's website and returns the role emails, official phones and social links it publishes. Billed once per company website with at least one of these, `$0.0015` Free to `$0.0009` Gold, with no start fee and `$0` when there is no contact. It returns no personal emails, does not look up people by name and does not check whether a mailbox exists.

- **Endpoint:** `https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items` (header `Authorization: Bearer {{APIFY_TOKEN}}`)
- **Body:**
```json
{
  "domainsToHarvest": ["{{Company Domain}}"],
  "maxTotalChargeUsd": 0.05
}
```
- **Clay Output Fields to Map:** `businessEmails`, `phones`, `socialLinks`, `verificationStatus`, `mailProvider`, `hasMx`, `hasSpf`, `hasDmarc`. `mx_valid_smtp_unchecked` means a role email on a domain that accepts mail, `business_contact_found` a phone or social link without a role email, and `no_business_contact` no contact and no charge.

---

## 2. `#5` Google Ads Transparency Direct-RPC (`$0.0007–$0.001`/Ad)

Pull competitor active creatives, copy snippets, video links, and landing pages without Chromium (`256 MB` RAM).

- **Endpoint:** `https://api.apify.com/v2/acts/studio001~google-ads-transparency-direct-rpc/run-sync-get-dataset-items` (header `Authorization: Bearer {{APIFY_TOKEN}}`)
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

- **Endpoint:** `https://api.apify.com/v2/acts/studio001~ats-jobs-direct-api/run-sync-get-dataset-items` (header `Authorization: Bearer {{APIFY_TOKEN}}`)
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

- **Endpoint:** `https://api.apify.com/v2/acts/studio001~similarweb-traffic-channel-intel-api/run-sync-get-dataset-items` (header `Authorization: Bearer {{APIFY_TOKEN}}`)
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

## 5. `#13` TikTok Shop Products & Sellers API *(Wave-4 Launch `2026-11-30`)*

Enrich e-commerce prospect tables or product catalogs with US TikTok Shop search matches, pricing, `sold_count`, ratings, and merchant info (`$0.0024–$0.003`/list item). *(Wave-5 `#14` Best Sellers & `#15` Seller Store launch `2026-12-01`.)*

- **Endpoint:** `https://api.apify.com/v2/acts/studio001~tiktok-shop-products-sellers-api/run-sync-get-dataset-items` (header `Authorization: Bearer {{APIFY_TOKEN}}`)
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
