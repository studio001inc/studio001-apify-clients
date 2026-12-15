# Verify Apify Dataset Emails with n8n: No CSV Export

A lead-scraping run already produces an Apify dataset. Exporting that dataset to CSV, uploading it to a verifier, and importing the result into a CRM adds two files and several places for field mappings to break.

The [Studio 001 Bulk Email Verifier](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) accepts the source dataset directly. Pass `inputDatasetId`, identify the email column with `emailField`, and route the verification rows into the next n8n nodes. Nested paths such as `contact.email` work, so the upstream data does not need to be flattened first.

This guide builds the pipeline with the standard Apify API and n8n HTTP Request nodes. It does not require a Standby Actor, a browser, or a CSV export.

## Input and output contract

Assume the upstream lead Actor produces rows like this:

```json
{
  "company": "Example Corp",
  "contact": {
    "name": "Ada Lovelace",
    "email": "ada@example.com"
  },
  "sourceUrl": "https://example.com/about"
}
```

The verifier input needs only the dataset ID and nested email path. Add an input cap and a hard event-spending cap before scheduling the workflow:

```json
{
  "inputDatasetId": "YOUR_DATASET_ID",
  "emailField": "contact.email",
  "maxInputItems": 500,
  "maxTotalChargeUsd": 0.5
}
```

`maxInputItems` is a global cap across dataset, direct, and inline inputs, with a maximum of 5,000. Dataset rows are read in pages of up to 1,000. The `inputDatasetId` field also accepts the alias `datasetId`.

The default `emailField` is `email`. That default also detects `Email`, `emailAddress`, `workEmail`, and `contactEmail`. Set an explicit dot path when the source uses nested data.

A verification row includes the normalized address, deliverability status, confidence, catch-all state, mail provider, and DNS results:

```json
{
  "type": "email_verification",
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

Treat `catch_all_found` as a review outcome, not as equivalent to `valid`. A catch-all mail server accepted the domain-level probe, but the individual mailbox is not confirmed.

## 1. Test the dataset chain with cURL

Use a token that can read the source dataset. When selecting a dataset through Apify Console, the resource picker requests `READ` access for the run. A direct API call needs the same access through its Apify token.

```bash
export APIFY_TOKEN="your_apify_token"
export SOURCE_DATASET_ID="your_source_dataset_id"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"inputDatasetId\": \"${SOURCE_DATASET_ID}\",
    \"emailField\": \"contact.email\",
    \"maxInputItems\": 500,
    \"smtpMode\": \"auto\",
    \"maxTotalChargeUsd\": 0.5
  }"
```

The response is the verifier's dataset item array. Filter on `verificationStatus`, not on the presence of an `email` field, because diagnostic rows intentionally redact addresses and technical evidence.

As verified from the [live Actor API](https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier) on December 15, 2026, the event price is `$0.75/1K` on Free, `$0.68` on Bronze, `$0.59` on Silver, and `$0.49` on Gold. Only `valid` and `catch_all_found` results trigger that event. There is no Actor start event. Invalid, syntax-bad, disposable, no-MX, unfound, empty-input, budget-exceeded, billing-error, and dataset-fetch-error outcomes have no item charge.

For live prices and the different billing units used by BounceVerify, Email Verifier Pro, and PNDA, see the [four-provider email verifier pricing comparison](https://studio001.co.kr/apis/bulk-email-verifier-api-pricing.html).

## 2. Build the two-request n8n chain

Use one HTTP Request node to run the upstream lead Actor and a second to verify its default dataset.

### Node A: run the lead Actor

Create an HTTP Request node with:

- **Method:** `POST`
- **URL:** `https://api.apify.com/v2/acts/YOUR_LEAD_ACTOR_ID/runs?waitForFinish=300`
- **Authentication:** an HTTP Header Auth credential containing `Authorization: Bearer YOUR_APIFY_TOKEN`
- **Body Content Type:** `JSON`
- **Body:** the upstream Actor's documented input

The completed run response contains `data.defaultDatasetId`. Keep that field in the node output. It is the link between the two steps.

For an existing dataset, skip Node A and place the known dataset ID directly in Node B.

### Node B: verify the default dataset

Connect Node A to another HTTP Request node with:

- **Method:** `POST`
- **URL:** `https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items`
- **Authentication:** the same Apify HTTP Header Auth credential
- **Body Content Type:** `JSON`
- **Body:** the expression below

```js
={{ JSON.stringify({
  inputDatasetId: $json.data.defaultDatasetId,
  emailField: "contact.email",
  maxInputItems: 500,
  smtpMode: "auto",
  maxTotalChargeUsd: 0.5
}) }}
```

If the upstream response is not wrapped in `data`, inspect the actual node output and use its `defaultDatasetId` path instead. Do not replace a missing dataset ID with a demo address; an absent source should stop the chain.

For records already present in n8n, no dataset is required. Send them through `datasetItems`:

```js
={{ JSON.stringify({
  datasetItems: $input.all().map(item => item.json),
  emailField: "contact.email",
  maxInputItems: 500,
  maxTotalChargeUsd: 0.5
}) }}
```

The same `emailField` mapping applies to inline rows.

## 3. Route deliverable, review, and suppressed rows

Add a Code node after the verifier. This example creates three branches as separate arrays, then returns the rows for an n8n Switch node:

```js
const rows = $input.all().map(item => item.json);

return rows.map(row => ({
  json: {
    ...row,
    route:
      row.verificationStatus === "valid" ? "crm_ready" :
      row.verificationStatus === "catch_all_found" ? "manual_review" :
      "suppressed"
  }
}));
```

Use a Switch node on `route`:

1. **`crm_ready`:** synchronize only `valid` rows to the CRM or sequencer review queue.
2. **`manual_review`:** retain `catch_all_found` and any rows your policy intentionally flags for inspection.
3. **`suppressed`:** log invalid, unfound, and diagnostic outcomes without sending them to outreach.

Do not auto-send email from this workflow. A verification result is one input to a review process, not permission to contact the address.

For a webhook-based version with an existing CRM payload, import [`b2b_email_verify_crm_hygiene.json`](https://github.com/studio001inc/studio001-apify-clients/blob/main/n8n/b2b_email_verify_crm_hygiene.json). Use the dataset chain above when the source is already an Apify dataset.

## 4. Handle limits and failures without hidden retries

**Keep the spend cap on every scheduled call.** Five hundred valid results cost `$0.375` on Free or `$0.245` on Gold. A `maxTotalChargeUsd` of `0.5` bounds the event spend for either case. Rows beyond the cap return `$0` `budget_exceeded` diagnostics instead of disappearing.

**Stop on dataset-read errors.** A `dataset_fetch_error` or `dataset_diagnostic` row means the source was not verified. Check dataset access and the `inputDatasetId` before rerunning. The Actor does not substitute its demo email when a supplied dataset cannot be read.

**Keep zero-charge billing diagnostics visible.** `billing_error` means the platform did not confirm a charge; the result is returned at `$0`. `no_input` and other input diagnostics also have no item charge. These rows redact email addresses, SMTP codes, catch-all state, DNS evidence, and harvested contacts.

**Do not add CAPTCHA solving or endless retries.** A blocked or unreadable source is a stop condition. Correct access or investigate the source rather than repeatedly spending on the same failure.

**Bound the upstream dataset.** `maxInputItems` prevents a large scrape from becoming an unexpectedly large verification run. If `inputItemsTruncated` is present, process the remaining source rows in a separately reviewed batch rather than silently assuming full coverage.

## Next step

Run the [Bulk Email Verifier & B2B Email Finder](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) with a small source dataset and a hard budget cap. Then connect the same `inputDatasetId` and `emailField` mapping in n8n. For direct lists, inline rows, name-and-domain discovery, and the complete output contract, use the [dataset chaining guide](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/b2b-email-verification-under-1-dollar-per-1k.md).
