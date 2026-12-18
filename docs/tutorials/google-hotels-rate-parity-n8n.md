# Build a Google Hotels Rate-Parity Monitor with Apify and n8n

Hotel rate parity breaks when an OTA lists a room below the hotel's own direct rate. Checking that manually across Booking.com, Expedia, Agoda, and official sites does not scale, especially when dates, occupancy, and currency change the result.

This guide builds a scheduled monitor that returns structured Google Hotels rates, keeps the full OTA matrix for the properties you need to inspect, and sends the cheapest results to Slack. The workflow uses the [Studio 001 Google Hotels Scraper API](https://studio001.co.kr/apis/google-hotels-scraper-api.html) and an importable n8n template. No browser, cookies, or Google login are required.

## What the monitor produces

Each hotel row includes the stay dates, lowest nightly price, total price, lowest OTA, rating, and booking URL. With `includeAllOtaOffers` enabled, enriched hotels also include `otaOffers[]` entries such as:

```json
{
  "name": "Example Hotel",
  "checkIn": "2027-01-15",
  "checkOut": "2027-01-17",
  "currency": "USD",
  "lowestPrice": 180.0,
  "totalPrice": 360.0,
  "lowestOta": "Agoda",
  "otaOffers": [
    {
      "provider": "Agoda",
      "nightlyPrice": 180.0,
      "isOfficialSite": false,
      "freeCancellation": true
    },
    {
      "provider": "Example Hotel",
      "nightlyPrice": 195.0,
      "isOfficialSite": true,
      "freeCancellation": true
    }
  ]
}
```

To find an OTA undercut, compare the offer where `isOfficialSite` is `true` with the cheapest offer where it is `false`. Keep the booking URLs with the alert so a revenue manager can verify the live rate before changing inventory.

## 1. Run the Google Hotels API once

Create an Apify token, then call the standard synchronous dataset endpoint. The input below limits the run to one city and ten enriched properties, with a hard spend cap.

```bash
export APIFY_TOKEN="your_apify_token"

curl -X POST \
  "https://api.apify.com/v2/acts/studio001~google-hotels-multi-ota-monitor/run-sync-get-dataset-items?token=${APIFY_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "queries": ["hotels in Tokyo"],
    "adults": 2,
    "currency": "USD",
    "maxResultsPerQuery": 15,
    "minRating": 4.2,
    "includeAllOtaOffers": true,
    "maxOtaEntitiesPerQuery": 10,
    "maxTotalChargeUsd": 0.5
  }'
```

Omit `checkIn` and `checkOut` during the first run. The Actor supplies future dates automatically. Add explicit ISO dates in production when the monitoring window must stay fixed.

As verified from the live Apify API on December 14, 2026, the primary hotel row costs `$3.00/1K` on Free and `$2.00/1K` on Gold. Optional multi-OTA enrichment adds `$1.50/1K` on Free or `$1.00/1K` on Gold, plus one `$0.00005` run-start event. Platform costs are included. Empty or blocked queries do not trigger hotel or OTA item charges.

For the Python version, use the included [`hotels_lowest_ota.py`](https://github.com/studio001inc/studio001-apify-clients/blob/main/python/hotels_lowest_ota.py) example:

```bash
pip install -U apify-client
python hotels_lowest_ota.py \
  --query "hotels in Tokyo" \
  --max-results 10 \
  --ota-limit 5
```

## 2. Import the n8n workflow

Download [`google_hotels_slack_monitor.json`](https://github.com/studio001inc/studio001-apify-clients/blob/main/n8n/google_hotels_slack_monitor.json), then open n8n and choose **Import from File**.

The workflow contains four steps:

1. **Schedule Every 12 Hours** runs the monitor twice daily.
2. **Run Google Hotels Multi-OTA Monitor** calls the Actor synchronously and returns dataset rows.
3. **Format Lowest OTA Deals** removes rows without a price, sorts by `lowestPrice`, keeps ten results, and formats the OTA and rating for Slack.
4. **Send Deal Alert to Slack** delivers the ranked list to your channel.

Set the `APIFY_TOKEN` environment variable for your n8n instance. Do not paste the token into a shared workflow or export it with credentials.

The included request searches Tokyo and Seoul, filters for ratings of at least `4.2`, requests up to 15 properties per query, and caps each run at `$0.50`. Change the `queries`, `currency`, dates, and price threshold in the HTTP Request node to match your market.

## 3. Connect Slack and test one execution

Create an n8n Slack credential with permission to post to the destination channel. Open **Send Deal Alert to Slack**, select that credential, and replace `YOUR_SLACK_CHANNEL_ID` with the channel ID.

Execute the workflow manually before activating the schedule. A useful alert should let the reader answer three questions without opening the dataset:

- Which hotel and search query produced the price?
- Which OTA is cheapest, and what is the nightly rate?
- How many OTA offers were returned?

For a parity-specific alert, extend the Code node to calculate the direct-rate gap:

```js
const items = $input.all().map(item => item.json);

return items.flatMap(hotel => {
  const offers = Array.isArray(hotel.otaOffers) ? hotel.otaOffers : [];
  const official = offers.find(offer => offer.isOfficialSite);
  const cheapestOta = offers
    .filter(offer => !offer.isOfficialSite && offer.nightlyPrice != null)
    .sort((a, b) => Number(a.nightlyPrice) - Number(b.nightlyPrice))[0];

  if (!official || !cheapestOta || official.nightlyPrice == null) return [];

  const gap = Number(official.nightlyPrice) - Number(cheapestOta.nightlyPrice);
  if (gap <= 0) return [];

  return [{
    json: {
      hotel: hotel.name,
      officialPrice: official.nightlyPrice,
      cheapestOta: cheapestOta.provider,
      cheapestOtaPrice: cheapestOta.nightlyPrice,
      undercutBy: gap,
      currency: hotel.currency,
      checkIn: hotel.checkIn,
      checkOut: hotel.checkOut,
    },
  }];
});
```

This returns only cases where the direct nightly rate is higher than an OTA rate. Add a Slack node after it, or write the rows to Google Sheets for a daily exception log.

## 4. Keep scheduled runs predictable

**Cap enrichment separately from search results.** A destination search can return hundreds of hotels, but a parity reviewer may only need the full OTA matrix for the top 10 or 20. Use `maxOtaEntitiesPerQuery` to enforce that boundary.

**Keep `maxTotalChargeUsd` on every schedule.** It is the final budget guard if a query returns more properties than expected.

**Store the run timestamp with every alert.** Hotel rates are date- and occupancy-specific. An alert without `checkIn`, `checkOut`, `adults`, and `currency` is difficult to reproduce.

**Treat blocked responses as a stop condition.** Do not add CAPTCHA solving or endless retries to the workflow. Empty and blocked queries return without item charges; investigate the target or run later instead.

**Compare like with like.** Before reporting an undercut, check room name, cancellation policy, taxes, and occupancy when those fields are available. A lower headline rate is not always the same product.

## Next step

Start with the [Google Hotels Scraper API](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) on Apify's free credit, then import the n8n monitor. For event-by-event price comparisons with Kestrel, Lergassy, and Zerobreak, use the live [Google Hotels API pricing comparison](https://studio001.co.kr/apis/google-hotels-api-pricing.html).
