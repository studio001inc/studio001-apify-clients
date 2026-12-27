# Collect Company Contacts from Websites or an Apify Dataset

The [Studio 001 Website Business Contacts](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) Actor reads company websites and returns the role emails, official phone numbers, and social profiles each company publishes. It takes a list of websites, another Actor's dataset, or inline rows from n8n and Make.

It leaves out personal emails, free webmail, personal mobile numbers, and addresses guessed from a person's name. It also does not check whether a mailbox exists: role emails come back with the domain's MX, SPF, and DMARC records and the status `mx_valid_smtp_unchecked`. Run a mailbox verifier on the list before a large send.

## Price

Billing is per company website with a contact, not per email or page. These prices were read from the [public Actor API](https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier) on December 27, 2026.

| Apify plan | 1,000 websites with a contact |
|---|---:|
| Free | $1.50 |
| Bronze | $1.35 |
| Silver | $1.15 |
| Gold | $0.90 |

A website counts when it has at least one role email on a domain that accepts mail, one official phone number, or one company social link. A social link alone is enough. Websites without a contact, websites that only list personal addresses, and failed pages cost `$0`, and there is no start fee.

Studio 001 is not the cheapest contact scraper on Apify. The [pricing comparison](https://studio001.co.kr/apis/website-contact-scraper-api-pricing.html) shows what 1,000 websites cost with 13 Actors.

## Read a list of websites

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "domainsToHarvest": ["stripe.com", "https://www.figma.com/"],
    "maxTotalChargeUsd": 0.05
  }'
```

You get one row per company website.

## Send long lists in runs of 25

Rows are written together after the last website has been read, and the default run timeout is 300 seconds. A run that hits the timeout can end with no rows. On December 27, 2026, runs of 25 websites took 139 and 157 seconds, and 50 websites took 362 seconds with a raised timeout.

There is no start fee, so 40 runs of 25 websites cost the same as one run of 1,000:

```python
from apify_client import ApifyClient

client = ApifyClient("YOUR_APIFY_TOKEN")
websites = ["stripe.com", "figma.com"]  # your full list

for i in range(0, len(websites), 25):
    run = client.actor("studio001/b2b-email-finder-smtp-mx-verifier").call(
        run_input={"domainsToHarvest": websites[i : i + 25], "maxTotalChargeUsd": 0.05}
    )
    for row in client.dataset(run.default_dataset_id).iterate_items():
        print(row["domain"], row["businessEmails"], row["phones"], row["socialLinks"])
```

## Chain another Actor's dataset

Pass the dataset ID of a finished run. The Actor reads the website from the `domain`, `companyDomain`, `website`, or `companyWebsite` column of each row.

```json
{
  "inputDatasetId": "YOUR_DATASET_ID",
  "mode": "domain",
  "maxInputItems": 25,
  "maxTotalChargeUsd": 0.05
}
```

Three things to know about the source rows:

- A row with a value in its `email`, `Email`, `emailAddress`, `workEmail`, or `contactEmail` column is treated as an email, and its website is not read. If your rows have such a column, set `emailField` to a name they do not use, such as `"none"`.
- A row with `firstName` and `lastName` next to the domain returns `personal_contact_excluded` at `$0`. The Actor does not look up named people.
- `maxInputItems` counts from the first row, up to 5,000. For a source longer than 25 rows, read the website column yourself and send it in batches as shown above, or use the [n8n guide](./apify-dataset-website-contacts-n8n.md).

## Pass rows inline

For rows already in memory, send only the website column:

```json
{
  "datasetItems": [
    {"website": "https://www.figma.com/"},
    {"website": "basecamp.com"}
  ],
  "maxTotalChargeUsd": 0.05
}
```

## Output

The row for `figma.com` from run `vuazQ8j8LBuluu4DH`, which read these two websites on December 27, 2026. `harvestedEmails`, `mxHosts`, `spfRecord`, `dmarcRecord`, and `smtpDetail` are left out here:

```json
{
  "type": "business_contact",
  "domain": "figma.com",
  "email": "press@figma.com",
  "businessEmails": ["press@figma.com"],
  "phones": [],
  "socialLinks": [
    {"platform": "x", "url": "https://x.com/figma"},
    {"platform": "youtube", "url": "https://youtube.com/figmadesign"},
    {"platform": "instagram", "url": "https://instagram.com/figma"},
    {"platform": "facebook", "url": "https://facebook.com/figmadesign"}
  ],
  "verificationStatus": "mx_valid_smtp_unchecked",
  "smtpChecked": false,
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "hasSpf": true,
  "hasDmarc": true
}
```

`basecamp.com` returned `no_business_contact` in the same run and was not billed.

| `verificationStatus` | Meaning | Charged |
|---|---|---|
| `mx_valid_smtp_unchecked` | A role email was found and its domain accepts mail. The mailbox was not checked | Yes, once per company |
| `business_contact_found` | An official phone number or company social link was found, but no role email | Yes, once per company |
| `no_business_contact` | No contact of these kinds was found | `$0` |
| `personal_contact_excluded` | The input was a personal, webmail, or other non-role address, or a person's name | `$0` |
| `invalid_syntax`, `invalid_disposable`, `invalid_no_mx` | An address you supplied cannot receive mail | `$0` |
| `risky_unverifiable`, `dataset_fetch_error`, `no_input`, `budget_exceeded`, `billing_error` | Diagnostics | `$0` |

`valid` and `catch_all_found` appear only when you connect your own SMTP relay.

## Check role addresses you already have

`emailsToVerify` takes published role addresses such as `security@stripe.com` and checks their format and mail records. An address on a domain that accepts mail is billed like a website, once per company. Personal and webmail addresses are hidden from the output and cost `$0`, so this is not a cleaner for a list of people.

## Budget and failures

`maxTotalChargeUsd` caps the spend of a run. Rows past the cap come back as `budget_exceeded` without contact details. If the platform does not confirm a charge, the row comes back as `billing_error`, also without a charge. A dataset that cannot be read returns one `dataset_fetch_error` row, and an empty input returns one `no_input` row.

`OUTPUT_METRICS` in the run's key-value store holds `businessDomainsBilled`, `itemsZeroChargeSkipped`, `datasetRowsRead`, and `inputItemsTruncated`.

## MCP

```text
https://mcp.apify.com?tools=studio001/b2b-email-finder-smtp-mx-verifier
```

For a workflow that writes the contacts to a CRM, import [`n8n/website_contacts_crm.json`](../../n8n/website_contacts_crm.json).
