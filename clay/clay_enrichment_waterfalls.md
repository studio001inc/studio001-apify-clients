# Clay B2B GTM Enrichment Waterfalls (Zero Extra Credits on Failures)

All recipes below run directly inside Clay's **Run Apify Actor** or **HTTP API** enrichment columns using **your own Apify account** and Studio 001's **$0-on-failure Pay-Per-Event (PPE)** pricing (`$0.00005` actor-start fee).

---

## Recipe 1: Website Traffic, Keywords & Tech Stack (`#11 Similarweb`)

Use **Run Apify Actor** -> `studio001/similarweb-traffic-channel-intel-api` (`256 MB` RAM, `$0.010`–`$0.012` / valid domain, `$0` if blocked or invalid):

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

**High-signal Clay formulas to map from output row:**
- `monthly_visits`, `mom_growth_pct`, `global_rank`, `primary_traffic_channel`
- `organic_search_share_pct` vs `paid_search_share_pct`
- `installed_technologies_count`, `employee_range`, `annual_revenue_range`
- Filter threshold: pass to outbound only when `below_threshold == false`.

---

## Recipe 2: AI Search Visibility & Organic Displacement Alert (`#12 AEO Monitor`)

Trigger high-intent AEO pitch emails when a prospect ranks Top-5 organically on Google (`organic_brand_rank <= 5`) yet is omitted from Google's AI Overview above them (`aio_displacement_risk == true`).

Use **HTTP API** column (`POST https://api.apify.com/v2/acts/studio001~ai-search-aeo-brand-monitor/run-sync-get-dataset-items`):
- Header: `Authorization: Bearer YOUR_APIFY_TOKEN`
- Body:
```json
{
  "queries": ["{{Target Buyer Keyword}}"],
  "brandNames": ["{{Company Name}}", "{{Company Domain}}"],
  "competitorBrands": ["{{Competitor 1}}", "{{Competitor 2}}"],
  "engines": ["google_aio"],
  "trendMode": true,
  "maxTotalChargeUsd": 0.05
}
```

**Alert columns to map:**
- `0.has_ai_answer`, `0.brand_mentioned`, `0.share_of_voice_pct`
- `0.organic_brand_rank`, `0.aio_displacement_risk` (send customized AEO gap audit!)

---

## Recipe 3: Hiring Growth Signals -> Decision-Maker Email Pattern (`#9 -> #4`)

1. **Column A (`studio001/ats-jobs-direct-api`):** Query `"boards": ["{{ATS Board e.g. greenhouse:stripe}}"]`, `"updatedSinceHours": 168`, `"maxJobsPerBoard": 5`, `"maxTotalChargeUsd": 0.05`. ($0 proxy cost!)
2. **Column B (`POST https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items`, header `Authorization: Bearer YOUR_APIFY_TOKEN`):**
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
Without your own SMTP relay, the first item (`0`) holds the likeliest address pattern with `verificationStatus` `"mx_valid_smtp_unchecked"` and `smtpChecked: false`, at `$0`: a suggestion to review, not a confirmed mailbox. Write into your CRM / Sequencer as verified only when the status is `"valid"` or `"catch_all_found"`, which requires `smtpRelayUrl` pointing at your own relay.
