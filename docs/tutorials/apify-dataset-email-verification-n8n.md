# Verify Apify Dataset Emails with n8n: No CSV Export

A lead-scraping run already produces an Apify dataset. Exporting that dataset to CSV, uploading it to a verifier, and importing the result into a CRM adds two files and several places for field mappings to break.

The [Studio 001 Bulk Email Validator](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) accepts the source dataset directly. Pass `inputDatasetId`, identify the email column with `emailField`, and route the result rows into the next n8n nodes. Nested paths such as `contact.email` work, so the upstream data does not need to be flattened first.

The Actor checks each address's syntax, flags disposable domains, and reads the domain's MX, SPF, and DMARC records. It does not check whether a mailbox exists: Apify Cloud blocks outbound port 25 and Studio 001 runs no SMTP relay. An address on a domain that accepts mail comes back as `mx_valid_smtp_unchecked`, and those rows cost `$0`.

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

The Actor input needs only the dataset ID and nested email path. Add an input cap and a hard event-spending cap before scheduling the workflow:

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

A result row includes the normalized address, status, `smtpChecked`, mail provider, and DNS results. This one came from Cloud run `1XJRb09jBJHT6EuEK` on December 16, 2026 (`mxHosts` and `smtpDetail` omitted):

```json
{
  "type": "email_verification",
  "email": "security@stripe.com",
  "verificationStatus": "mx_valid_smtp_unchecked",
  "confidenceScore": 0.45,
  "isCatchAll": null,
  "smtpChecked": false,
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "hasSpf": true,
  "hasDmarc": true
}
```

Treat `mx_valid_smtp_unchecked` as "the domain accepts mail", not as a confirmed mailbox. `valid` and `catch_all_found` appear only when you pass the URL of your own SMTP relay in `smtpRelayUrl`, and `catch_all_found` still leaves the individual mailbox unconfirmed. The [dataset chaining guide](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/b2b-email-verification-under-1-dollar-per-1k.md) lists every status and the relay contract.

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

The response is the Actor's dataset item array. Filter on `verificationStatus`, not on the presence of an `email` field, because diagnostic rows intentionally redact addresses and technical evidence.

As verified from the [live Actor API](https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier) on December 16, 2026, the `email-verified` event costs `$0.75/1K` on Free, `$0.68` on Bronze, `$0.59` on Silver, and `$0.49` on Gold. It fires only for `valid` or `catch_all_found` results that an SMTP check through your own relay confirmed. Without a relay, every row in this guide costs `$0`, and there is no Actor start event.

For live prices and the different billing units used by BounceVerify, Email Verifier Pro, and PNDA, see the [four-provider email verifier pricing comparison](https://studio001.co.kr/apis/bulk-email-verifier-api-pricing.html).

## 2. Build the two-request n8n chain

Use one HTTP Request node to run the upstream lead Actor and a second to check its default dataset.

### Node A: run the lead Actor

Create an HTTP Request node with:

- **Method:** `POST`
- **URL:** `https://api.apify.com/v2/acts/YOUR_LEAD_ACTOR_ID/runs?waitForFinish=300`
- **Authentication:** an HTTP Header Auth credential containing `Authorization: Bearer YOUR_APIFY_TOKEN`
- **Body Content Type:** `JSON`
- **Body:** the upstream Actor's documented input

The completed run response contains `data.defaultDatasetId`. Keep that field in the node output. It is the link between the two steps.

For an existing dataset, skip Node A and place the known dataset ID directly in Node B.

### Node B: check the default dataset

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

## 3. Route confirmed, review, and suppressed rows

Add a Code node after the Actor. This example labels each row with a route, then returns the rows for an n8n Switch node:

```js
const rows = $input.all().map(item => item.json);
const review = new Set(["mx_valid_smtp_unchecked", "catch_all_found", "risky_unverifiable"]);

return rows.map(row => ({
  json: {
    ...row,
    route:
      row.verificationStatus === "valid" && row.smtpChecked === true ? "crm_ready" :
      review.has(row.verificationStatus) ? "manual_review" :
      "suppressed"
  }
}));
```

Use a Switch node on `route`:

1. **`crm_ready`:** `valid` rows that an SMTP check through your own relay confirmed. Without a relay, this branch stays empty.
2. **`manual_review`:** `mx_valid_smtp_unchecked` (the domain accepts mail; the mailbox was not checked), `catch_all_found`, and `risky_unverifiable`. Confirm these with your own relay or another verifier before any outreach.
3. **`suppressed`:** `invalid_syntax`, `invalid_disposable`, `invalid_no_mx`, `invalid`, unfound, and diagnostic outcomes. Log them without sending them to outreach.

Do not auto-send email from this workflow. A check result is one input to a review process, not permission to contact the address.

For a webhook-based version with an existing CRM payload, import [`b2b_email_verify_crm_hygiene.json`](https://github.com/studio001inc/studio001-apify-clients/blob/main/n8n/b2b_email_verify_crm_hygiene.json). Use the dataset chain above when the source is already an Apify dataset.

## 4. Handle limits and failures without hidden retries

**Keep the spend cap on every scheduled call.** Without your own relay, nothing in this workflow is billed. With a relay, five hundred relay-confirmed results cost `$0.375` on Free or `$0.245` on Gold, and a `maxTotalChargeUsd` of `0.5` bounds the event spend for either case. Rows beyond the cap return `$0` `budget_exceeded` diagnostics instead of disappearing.

**Stop on dataset-read errors.** A `dataset_fetch_error` or `dataset_diagnostic` row means the source was not read. Check dataset access and the `inputDatasetId` before rerunning. The Actor does not substitute its demo email when a supplied dataset cannot be read.

**Keep zero-charge billing diagnostics visible.** `billing_error` means the platform did not confirm a charge; the result is returned at `$0`. `no_input` and other input diagnostics also have no item charge. These rows redact email addresses, SMTP codes, catch-all state, DNS evidence, and harvested contacts.

**Do not add CAPTCHA solving or endless retries.** A blocked or unreadable source is a stop condition. Correct access or investigate the source rather than repeatedly spending on the same failure.

**Bound the upstream dataset.** `maxInputItems` prevents a large scrape from becoming an unexpectedly large run. If `inputItemsTruncated` is present, process the remaining source rows in a separately reviewed batch rather than silently assuming full coverage.

## Next step

Run the [Bulk Email Validator & B2B Email Finder](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) with a small source dataset and a hard budget cap. Then connect the same `inputDatasetId` and `emailField` mapping in n8n. For direct lists, inline rows, name-and-domain suggestions, your own relay, and the complete output contract, use the [dataset chaining guide](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/b2b-email-verification-under-1-dollar-per-1k.md).
