# B2B Email Verification Under $1/1K ($0.49–$0.75/1K) with Port-25 HTTP Relay & $0 Bounce Billing

<!-- Optional: append ?fpr=YOUR_ID to Apify links -->

Outbound GTM teams and RevOps engineers routinely overpay **`$3.00–$8.00` per 1,000 emails** on ZeroBounce, NeverBounce, or BounceVerify—and still get billed credits for invalid, disposable, or unverifiable catch-all addresses. Meanwhile, DIY verification scripts running on AWS EC2 or standard cloud containers fail silently because outbound TCP **Port 25** is blocked by default.

**Studio 001's [`b2b-email-finder-smtp-mx-verifier`](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h)** solves both problems in **`128 MB` RAM** (`$0` proxy overhead):

- **New Pay-Per-Event Pricing (`$0.49–$0.75/1K`):** **`$0.00075`** (`$0.75/1K`) on Free/Bronze down to **`$0.00049`** (`$0.49/1K`) on Gold+—only billed when `verificationStatus` is `valid` or `catch_all_found`.
- **`$0` on Invalid / Bounced / Not-Found:** You pay `$0` item fees for `invalid`, `invalid_syntax`, `invalid_no_mx`, `invalid_disposable`, `risky_unverifiable`, and `not_found`.
- **Port-25 HTTP Relay (`smtpMode: "auto"`) + DoH Security Audit:** Checks Cloudflare & Google DNS-over-HTTPS (`MX`, `SPF`, `DMARC`, mail provider fingerprinting), catches catch-all domains, and routes `RCPT TO` probes via an optional Port-25 HTTP relay without crashing on cloud Port-25 blocks.

---

## Price & Architecture Comparison

| Solution | Cost per 1,000 Verified Emails | Billed on Invalid / Syntax Errors? | DNS (`MX`/`SPF`/`DMARC`) + Catch-All | Standby `/mcp` & Clay Ready |
|---|---:|---|---|---|
| **ZeroBounce / NeverBounce** *(typical SaaS tiers)* | ~$3.00–$8.00 / 1K | Often burns credits upfront | Varies by plan | Separate SaaS key & monthly seats |
| **BounceVerify / Legacy Actors** | ~$1.50–$4.00 / 1K | Often billed per attempt | Limited | Batch-only |
| **Studio 001 `#4` Verifier** | **`$0.49–$0.75 / 1K`** | **`$0` on invalid / bounced / not found** | Full DoH + SMTP `RCPT TO` + provider detection | **Yes (`128 MB`, `/mcp`, `/api/run`, Clay, n8n)** |

---

## Quickstart 1: Verify & Find Corporate Emails via cURL

Verify a batch of existing CRM emails (`emailsToVerify`), discover from `{firstName, lastName, domain}` (`leads`), or harvest public contact pages (`domainsToHarvest`):

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST "https://studio001--b2b-email-finder-smtp-mx-verifier.apify.actor/api/run" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "emailsToVerify": ["security@stripe.com", "invalid-syntax@"],
    "leads": [
      { "firstName": "Patrick", "lastName": "Collison", "domain": "stripe.com" }
    ],
    "smtpMode": "auto",
    "maxPatternsPerLead": 8,
    "maxTotalChargeUsd": 0.25
  }'
```

### Sample Deliverable Output (`$0.00049–$0.00075` billed only on `valid` / `catch_all_found`)

```json
{
  "type": "email_verification",
  "domain": "stripe.com",
  "email": "security@stripe.com",
  "verificationStatus": "valid",
  "confidenceScore": 0.98,
  "isCatchAll": false,
  "smtpCode": 250,
  "smtpDetail": "2.1.5 OK",
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "mxHosts": ["aspmx.l.google.com", "alt1.aspmx.l.google.com"],
  "hasSpf": true,
  "hasDmarc": true
}
```

---

## Quickstart 2: Automated CRM Hygiene in n8n & Clay

- **n8n Valid-Only CRM Hygiene Workflow:** Import [`n8n/b2b_email_verify_crm_hygiene.json`](../../n8n/b2b_email_verify_crm_hygiene.json). It accepts a webhook batch from HubSpot/Pipedrive/Salesforce, deduplicates addresses, verifies at `$0.49–$0.75/1K`, routes `valid` / `catch_all_found` leads to your CRM sync webhook, and suppresses bounces at `$0` item cost.
- **Clay HTTP API Column:** Copy the `#4` recipe in [`clay/README.md`](../../clay/README.md) (`run-sync-get-dataset-items?token={{APIFY_TOKEN}}` or Standby `/api/run`) and filter your sequencer export on `verificationStatus in ["valid", "catch_all_found"]`.
- **AI Agents & Published Tasks:** Connect Claude Desktop or Cursor to `https://mcp.apify.com?tools=actors,docs,tasks` or `https://studio001--b2b-email-finder-smtp-mx-verifier.apify.actor/mcp` (`verify_b2b_email`).

---

## Custom Port-25 Relays & Enterprise Lead Pipelines

Want a dedicated private Port-25 SMTP relay, custom B2B waterfall enrichment in Clay/n8n, or high-volume verification? Contact [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com).
