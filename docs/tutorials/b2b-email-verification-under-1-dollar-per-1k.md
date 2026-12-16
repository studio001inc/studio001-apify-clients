# B2B Email Checks with Dataset Chaining: Syntax, MX, SPF and DMARC at $0

The [Studio 001 Bulk Email Validator & B2B Email Finder](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) checks direct lists, another Actor's dataset, inline n8n rows, and name-and-domain leads in one pure-RUN Actor. It returns syntax, disposable-domain, MX, SPF, DMARC, and mail-provider fields without requiring a browser or a Standby server.

It does not check whether a mailbox exists. Apify Cloud blocks outbound port 25 and Studio 001 runs no SMTP relay, so an address on a domain that accepts mail comes back as `mx_valid_smtp_unchecked` with `smtpChecked: false`. To add a mailbox check, pass the URL of your own SMTP relay (see [Add a mailbox check with your own relay](#add-a-mailbox-check-with-your-own-relay)).

Results without an SMTP check cost `$0`. The `email-verified` event fires only for `valid` or `catch_all_found` results that a check through your own relay confirmed, and the current pricing has no Actor start event.

## Pricing verified from the live API

Prices below were read from the public Apify Actor APIs on December 16, 2026. The billing units are not identical, so compare what each event covers along with the tier prices.

| Provider | Free | Bronze | Silver | Gold | Billing notes |
|---|---:|---:|---:|---:|---|
| **Studio 001** | **$0.75/1K** | **$0.68/1K** | **$0.59/1K** | **$0.49/1K** | Only results your own SMTP relay confirms; every result without an SMTP check `$0`; no start event |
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

## Check a direct list through the standard RUN API

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "emailsToVerify": ["security@stripe.com", "test@notion.so", "bad-syntax", "someone@mailinator.com"],
    "smtpMode": "auto"
  }'
```

`smtpMode: "auto"`, the default, runs the syntax, disposable-domain, and DNS checks and stops there unless you pass `smtpRelayUrl`. `mx_only` never runs SMTP. `relay` without `smtpRelayUrl`, and `direct` on Apify, end at once with one `$0` `smtp_route_unavailable` row instead of waiting on a blocked port.

This request returned the following statuses in Cloud run `1XJRb09jBJHT6EuEK` (build 0.1.22) on December 16, 2026, with no billed events:

| Input | `verificationStatus` |
|---|---|
| `security@stripe.com` | `mx_valid_smtp_unchecked` |
| `test@notion.so` | `invalid_no_mx` |
| `bad-syntax` | `invalid_syntax` |
| `someone@mailinator.com` | `invalid_disposable` |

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

Set `emailField` to `contact.email` when all rows use that nested shape. Rows can also contain `firstName`, `lastName`, and `domain`. Without a relay, such a row returns the likeliest corporate address pattern for that name and domain, marked `mx_valid_smtp_unchecked`: a suggestion, not a confirmed mailbox. With your own relay, the Actor tests ranked patterns and stops on the first `valid` or `catch_all_found` match.

For webhook-based CRM hygiene, import [`n8n/b2b_email_verify_crm_hygiene.json`](../../n8n/b2b_email_verify_crm_hygiene.json). It syncs only relay-confirmed `valid` or `catch_all_found` rows to the CRM and holds every other row, including `mx_valid_smtp_unchecked`, on a `$0` branch for review. A DNS check does not confirm a mailbox, and no check grants permission to send outreach.

## Output example

This row came from the same Cloud run, `1XJRb09jBJHT6EuEK`:

```json
{
  "type": "email_verification",
  "domain": "stripe.com",
  "email": "security@stripe.com",
  "verificationStatus": "mx_valid_smtp_unchecked",
  "confidenceScore": 0.45,
  "isCatchAll": null,
  "smtpChecked": false,
  "smtpCode": null,
  "smtpDetail": "SMTP mailbox check not run: Apify Cloud blocks outbound port 25 and no smtpRelayUrl was given. Status comes from syntax, disposable-domain and MX checks only.",
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "mxHosts": ["aspmx.l.google.com", "alt1.aspmx.l.google.com", "alt2.aspmx.l.google.com", "aspmx2.googlemail.com", "aspmx3.googlemail.com"],
  "hasSpf": true,
  "hasDmarc": true
}
```

Important fields:

| Field | Meaning |
|---|---|
| `verificationStatus` | Outcome used for downstream routing (see the status table below) |
| `smtpChecked` | `true` only when an SMTP check through your relay accepted or rejected the mailbox |
| `confidenceScore` | Confidence associated with the returned verdict |
| `isCatchAll` | `null` without an SMTP check; with your relay, whether the domain accepted a randomized nonexistent mailbox |
| `smtpCode`, `smtpDetail` | SMTP response from your relay, or why no SMTP check ran |
| `mailProvider` | Detected provider such as Google Workspace or Microsoft 365 |
| `hasMx`, `mxHosts` | MX presence and priority-sorted hosts |
| `hasSpf`, `hasDmarc` | Mail-security policy presence |
| `type` | Verification, lead-discovery, domain-audit, dataset-diagnostic, or input-diagnostic row |
| `datasetId` | Source dataset on dataset diagnostic rows |

Statuses:

| `verificationStatus` | Meaning | Charged |
|---|---|---|
| `mx_valid_smtp_unchecked` | Domain has MX records; the mailbox was not checked | `$0` |
| `invalid_syntax`, `invalid_disposable`, `invalid_no_mx` | Bad syntax, disposable domain, or no MX records | `$0` |
| `valid` | Your relay's SMTP check accepted the mailbox | Yes |
| `catch_all_found` | Your relay's SMTP check accepted it, but the domain accepts any address | Yes |
| `invalid`, `risky_unverifiable` | Your relay rejected the mailbox, or gave no mailbox answer | `$0` |
| `not_found`, `mx_valid_no_public_email` | No lead pattern, or no public email on the domain's pages | `$0` |
| `dataset_fetch_error`, `no_input`, `smtp_route_unavailable`, `budget_exceeded`, `billing_error` | Diagnostics | `$0` |

`mx_valid_smtp_unchecked` means the domain accepts mail, not that the mailbox exists. `catch_all_found` is not equivalent to `valid` either: the domain accepts all addresses, so the individual mailbox remains unconfirmed.

## Add a mailbox check with your own relay

Pass `smtpRelayUrl`, and `smtpRelayToken` if your relay needs one, in raw JSON input. The Actor then sends each address and its MX host to `POST <smtpRelayUrl>/verify` as `{"mxHost", "email", "heloDomain", "fromEmail"}` and expects `{"reachable", "smtpCode", "message", "result"}` back, where `result` is `accepted`, `rejected`, or another outcome. The relay needs outbound port 25 to the recipients' mail servers. Only relay-checked results can become `valid` or `catch_all_found`, and only those are billed.

## Budget and failure behavior

Set `maxTotalChargeUsd` on every scheduled run that passes a relay. Without a relay no result is billable. A value of `0` permits no billable events. Rows beyond the cap return `$0` `budget_exceeded` diagnostics instead of disappearing.

If the platform does not confirm a charge, the Actor returns a `$0` `billing_error` row. Unreadable datasets return a `$0` `dataset_diagnostic` or `dataset_fetch_error` outcome and never silently substitute the demo email. Inputs with no targets return a `$0` `input_diagnostic` row.

Unbilled diagnostics redact email addresses, SMTP codes, catch-all state, DNS evidence, and harvested contacts. `OUTPUT_METRICS` includes `itemsBilled`, `itemsZeroChargeSkipped`, `datasetRowsRead`, `datasetInputsExtracted`, `domainsAudited`, `smtpRoute`, and unit economics.

Do not add CAPTCHA solving or endless retries around blocked or unreadable sources. Correct access or investigate the source before a separately reviewed rerun.

## MCP and automation

The Actor is a standard pure-RUN Actor with `LIMITED_PERMISSIONS`. Apify can expose it through its hosted MCP server without a Standby deployment:

```text
https://mcp.apify.com?tools=studio001/b2b-email-finder-smtp-mx-verifier
```

Send at least one target. Apify fills the schema defaults, so an empty `{}` input returns one `$0` `no_input` row rather than a demo result. Platform costs are included in the pay-per-event price.
