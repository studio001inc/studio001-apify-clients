# Collect Company Contacts from an Apify Dataset with n8n: No CSV Export

A lead-scraping run often gives you company names and websites but no way to reach the companies. Exporting that dataset to CSV, running it through a contact tool, and importing the result into a CRM adds two files and several places for field mappings to break.

The [Studio 001 Website Business Contacts](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) Actor can take the website column straight from the dataset. It reads each company's website and returns the role emails, official phone numbers, and social profiles published there.

It leaves out personal emails, free webmail, personal mobile numbers, and guessed addresses. It does not check whether a mailbox exists, so run a mailbox verifier before a large send.

This guide uses the standard Apify API and n8n HTTP Request nodes.

## What it costs

Billing is per company website with a contact: $1.50 per 1,000 on the Free plan, $1.35 on Bronze, $1.15 on Silver, and $0.90 on Gold, read from the [public Actor API](https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier) on December 27, 2026. A company social link alone is enough to count. Websites without a contact cost `$0`, and there is no start fee.

Some other contact scrapers on Apify cost less. The [pricing comparison](https://studio001.co.kr/apis/website-contact-scraper-api-pricing.html) lists 13 Actors with the total for 1,000 websites.

## Short lists: pass the dataset ID

For up to about 25 rows, one request is enough. The Actor reads the `domain`, `companyDomain`, `website`, or `companyWebsite` column of each row:

```bash
export APIFY_TOKEN="your_apify_token"
export SOURCE_DATASET_ID="your_source_dataset_id"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items" \
  -H "Authorization: Bearer ${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d "{
    \"inputDatasetId\": \"${SOURCE_DATASET_ID}\",
    \"mode\": \"domain\",
    \"maxInputItems\": 25,
    \"maxTotalChargeUsd\": 0.05
  }"
```

If your rows also have an `email` column, add `"emailField": "none"`. Otherwise a row with an email value is treated as an email and its website is not read.

## Longer lists: runs of 25 in n8n

The Actor writes its rows together after the last website, and the default run timeout is 300 seconds. In our runs on December 27, 2026, 25 websites took 139 and 157 seconds, while 50 did not finish in 300. Because there is no start fee, splitting the list costs nothing extra.

### Node A: run the lead Actor

Create an HTTP Request node with:

- **Method:** `POST`
- **URL:** `https://api.apify.com/v2/acts/YOUR_LEAD_ACTOR_ID/runs?waitForFinish=60`
- **Authentication:** an HTTP Header Auth credential with the name `Authorization` and the value `Bearer YOUR_APIFY_TOKEN`
- **Body Content Type:** `JSON`
- **Body:** the lead Actor's documented input

The response contains `data.defaultDatasetId`. `waitForFinish` waits for at most 60 seconds, so for a longer run add a Wait node, or start this workflow from the lead Actor's finished-run webhook. If the dataset already exists, skip this node.

### Node B: read the website column

Add another HTTP Request node:

- **Method:** `GET`
- **URL:** `https://api.apify.com/v2/datasets/{{ $json.data.defaultDatasetId }}/items?clean=true&fields=website`
- **Authentication:** the same credential

Replace `website` with the name of the column that holds the company website.

### Node C: split into runs of 25

Add a Code node:

```js
const sites = new Set();
for (const item of $input.all()) {
  const site = String(item.json.website || '').trim();
  if (site) sites.add(site);
}
const list = [...sites];
const runs = [];
for (let i = 0; i < list.length; i += 25) {
  runs.push({ json: { domainsToHarvest: list.slice(i, i + 25) } });
}
return runs;
```

### Node D: collect the contacts

Add an HTTP Request node:

- **Method:** `POST`
- **URL:** `https://api.apify.com/v2/acts/studio001~b2b-email-finder-smtp-mx-verifier/run-sync-get-dataset-items`
- **Authentication:** the same credential
- **Body Content Type:** `JSON`
- **Body:** the expression below
- **Options:** Timeout `300000`, Batching with 1 item per batch

```js
={{ JSON.stringify({
  domainsToHarvest: $json.domainsToHarvest,
  maxTotalChargeUsd: 0.05
}) }}
```

Keep the timeout at 300 seconds. With a shorter one, n8n can stop waiting while the run finishes and bills its rows. The `0.05` cap covers 25 websites on the Free plan ($0.0375).

### Node E: route the rows

This Code node keeps the fields a CRM needs and gives each row a route:

```js
return $input.all().map(({ json: row }) => {
  const emails = row.businessEmails || [];
  const phones = (row.phones || []).map(p => p.number);
  const social = (row.socialLinks || []).map(s => s.url);
  return {
    json: {
      domain: row.domain,
      emails,
      phones,
      social,
      status: row.verificationStatus,
      route: emails.length ? 'role_email' : phones.length || social.length ? 'phone_or_social' : 'no_contact'
    }
  };
});
```

Connect a Switch node on `route`:

1. **`role_email`:** a published role address on a domain that accepts mail. Check the mailbox before you send.
2. **`phone_or_social`:** a phone number or company profile, but no role email.
3. **`no_contact`:** nothing to deliver, not billed. This route also catches diagnostic rows, so log `status`.

Rows do not repeat the company name from your source. Join them back on the website domain.

## What a row looks like

From run `vuazQ8j8LBuluu4DH` on December 27, 2026, shortened to the main fields:

```json
{
  "type": "business_contact",
  "domain": "figma.com",
  "email": "press@figma.com",
  "businessEmails": ["press@figma.com"],
  "phones": [],
  "socialLinks": [
    {"platform": "x", "url": "https://x.com/figma"},
    {"platform": "instagram", "url": "https://instagram.com/figma"}
  ],
  "verificationStatus": "mx_valid_smtp_unchecked",
  "smtpChecked": false,
  "mailProvider": "Google Workspace",
  "hasMx": true,
  "hasSpf": true,
  "hasDmarc": true
}
```

`mx_valid_smtp_unchecked` means the domain accepts mail. It does not confirm the mailbox. The [dataset chaining guide](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/website-contacts-dataset-chaining.md) lists every status and whether it is charged.

## When something fails

- **`dataset_fetch_error`:** the source dataset was not read. Check the dataset ID and that your token can read it.
- **`budget_exceeded`:** the run reached `maxTotalChargeUsd`. The remaining rows come back without contact details and without a charge.
- **`billing_error`:** the platform did not confirm a charge. The row is not billed and its contact details are removed.
- **No rows and a timed-out run:** use fewer websites per run or raise the timeout in the run options.

Do not auto-send email from this workflow. A published role address is not permission to contact it.

## Import a ready workflow

[`website_contacts_crm.json`](https://github.com/studio001inc/studio001-apify-clients/blob/main/n8n/website_contacts_crm.json) receives a list of websites on a webhook, splits it into runs of 25, and sends the companies with a contact to your CRM.
