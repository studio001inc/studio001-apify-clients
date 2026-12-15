# B2B Email Verification with Dataset Chaining and $0 Bounce Billing

The [Studio 001 Bulk Email Verifier & B2B Email Finder](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) verifies direct lists, another Actor's dataset, inline n8n rows, and corporate leads in one pure-RUN Actor. It returns deliverability, catch-all, MX, SPF, DMARC, and mail-provider fields without requiring a browser or a Standby server.

Only `valid` and `catch_all_found` results trigger the `email-verified` event. Invalid, syntax-bad, disposable, no-MX, unfound, empty-input, budget-exceeded, billing-error, and dataset-error outcomes have no item charge. The current pricing has no Actor start event.

## Pricing verified from the live API

Prices below were read from the public Apify Actor APIs on December 15, 2026. The billing units are not identical, so compare the event descriptions along with the tier prices.

| Provider | Free | Bronze | Silver | Gold | Billing notes |
|---|---:|---:|---:|---:|---|
| **Studio 001** | **$0.75/1K** | **$0.68/1K** | **$0.59/1K** | **$0.49/1K** | Valid or catch-all results; invalid and unfound outcomes `$0`; no start event |
| BounceVerify | $0.89/1K | $0.80/1K | $0.75/1K | $0.65/1K | `email-verified` event; no Actor start event in current public pricing |
| Email Verifier Pro | $0.85/1K | $0.85/1K | $0.80/1K | $0.60/1K | Every default dataset result; `$0.00005` Actor start |
| PNDA Email Verifier | $0.95/1K | $0.95/1K | $0.903/1K | $0.855/1K | Valid/invalid plus catch-all events; unknown free; `$0.005` Actor start |

Primary sources: [Studio 001](https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier), [BounceVerify](https://api.apify.com/v2/acts/bounceverify~bounceverify-email-verifier), [Email Verifier Pro](https://api.apify.com/v2/acts/blessiticus~email-verifier-pro), and [PNDA](https://api.apify.com/v2/acts/pnda~email-verifier). See the [full buyer pricing page](https://studio001.co.kr/apis/bulk-email-verifier-api-pricing.html) for the event-by-event comparison.

## Chain an Apify dataset without CSV

Use `inputDatasetId` for any source dataset your token can read. `emailField` accepts nested dot paths such as `contact.email`.

```json
{
  "inputDatasetId": "YOUR_DATASET_ID",
  "emailField": "contact.email",
  "maxInputItems": 5000,
  "maxTotalChargeUsd": 0.5
}
```

The resource picker requests `READ` access for the selected dataset. Dataset rows are read in pages of up to 1,000. `maxInputItems` is a global cap across dataset, direct, and inline inputs, with a maximum of 5,000. Overflow is reported as `inputItemsTruncated`.

With the default `email` mapping, the Actor also detects `Email`, `emailAddress`, `workEmail`, and `contactEmail`. Use an explicit path for nested or custom schemas.

For the complete n8n two-node chain, use [Verify Apify Dataset Emails with n8n: No CSV Export](./apify-dataset-email-verification-n8n.md).

## Verify a direct list through the standard RUN API

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "emailsToVerify": ["security@stripe.com", "invalid-syntax"],
    "smtpMode": "auto",
    "maxTotalChargeUsd": 0.25
  }'
```

`smtpMode: "auto"` selects the available verification route. `mx_only` skips SMTP and returns DNS intelligence. The optional relay configuration remains available for advanced raw-JSON inputs; ordinary runs do not need it.

## Pass n8n or Make rows inline

When the records are already in memory, use `datasetItems` instead of creating a dataset:

```json
{
  "datasetItems": [
    {"email": "alice@acme.io"},
    {"email": "ada@example.com"},
    {"firstName": "Ada", "lastName": "Lovelace", "domain": "example.com"}
  ],
  "emailField": "email",
  "maxTotalChargeUsd": 0.25
}
```

Set `emailField` to `contact.email` when all rows use that nested shape. Rows can also contain `firstName`, `lastName`, and `domain` for ranked corporate-pattern discovery. Discovery stops on the first valid or catch-all match.

For webhook-based CRM hygiene, import [`n8n/b2b_email_verify_crm_hygiene.json`](../../n8n/b2b_email_verify_crm_hygiene.json). Route `valid` rows to the CRM review step, keep `catch_all_found` in manual review, and suppress invalid or unfound outcomes. Verification does not itself grant permission to send outreach.

## Output example

This is the shape returned by a successful Cloud run:

```json
{
  "type": "email_verification",
  "domain": "stripe.com",
  "email": "security@stripe.com",
  "verificationStatus": "catch_all_found",
  "confidenceScore": 0.65,
  "isCatchAll": true,
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "hasSpf": true,
  "hasDmarc": true
}
```

Important fields:

| Field | Meaning |
|---|---|
| `verificationStatus` | Deliverability or diagnostic outcome used for downstream routing |
| `confidenceScore` | Confidence associated with the returned verdict |
| `isCatchAll` | Whether the domain accepted a randomized nonexistent mailbox |
| `mailProvider` | Detected provider such as Google Workspace or Microsoft 365 |
| `hasMx`, `mxHosts` | MX presence and priority-sorted hosts |
| `hasSpf`, `hasDmarc` | Mail-security policy presence |
| `type` | Verification, lead-discovery, domain-audit, dataset-diagnostic, or input-diagnostic row |
| `datasetId` | Source dataset on dataset diagnostic rows |

`catch_all_found` is not equivalent to `valid`: the domain accepts all addresses, so the individual mailbox remains unconfirmed.

## Budget and failure behavior

Set `maxTotalChargeUsd` on every scheduled run. A value of `0` permits no billable events. Rows beyond the cap return `$0` `budget_exceeded` diagnostics instead of disappearing.

If the platform does not confirm a charge, the Actor returns a `$0` `billing_error` row. Unreadable datasets return a `$0` `dataset_diagnostic` or `dataset_fetch_error` outcome and never silently substitute the demo email. Explicitly empty inputs return a `$0` `input_diagnostic` row.

Unbilled diagnostics redact email addresses, SMTP codes, catch-all state, DNS evidence, and harvested contacts. `OUTPUT_METRICS` includes `itemsBilled`, `itemsZeroChargeSkipped`, `datasetRowsRead`, `datasetInputsExtracted`, `domainsAudited`, and unit economics.

Do not add CAPTCHA solving or endless retries around blocked or unreadable sources. Correct access or investigate the source before a separately reviewed rerun.

## MCP and automation

The Actor is a standard pure-RUN Actor with `LIMITED_PERMISSIONS`. Apify can expose it through its hosted MCP server without a Standby deployment:

```text
https://mcp.apify.com?tools=studio001/b2b-email-finder-smtp-mx-verifier
```

An empty `{}` call runs the prefilled example. Platform costs are included in the pay-per-event price.
