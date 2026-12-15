# Build a TikTok Shop UGC Product Feed with n8n, Apify, and OpenAI

Manual product research breaks down quickly when every candidate needs a sales check, a storefront check, a compliance review, and a usable product photo. This guide walks through a 36-node n8n workflow that turns TikTok Shop US best sellers into structured, compliance-checked UGC shot briefs.

The workflow is designed for authorized brands, official TikTok Shop affiliates, and creative studios working with fashion, accessories, bags, and home goods. It runs twice a week or on demand, writes ready items to Google Sheets, routes uncertain items to manual review, and sends Slack alerts.

**Use the complete template:** [Build TikTok Shop UGC shot briefs with Apify, OpenAI, and Google Sheets](https://n8n.io/workflows/24493-build-tiktok-shop-ugc-shot-briefs-with-apify-openai-and-google-sheets/)

## The pipeline

1. Load category, ranking, compliance, and budget settings.
2. Fetch TikTok Shop best sellers through [Studio 001 TikTok Shop Best Sellers Scraper](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h).
3. Read existing product IDs from the `Production_Queue` Google Sheet and remove duplicates.
4. Block regulated health, supplement, weight-loss, skincare, and medical listings before any AI request.
5. Rank eligible products by estimated GMV and discount momentum.
6. Audit each shortlisted storefront through [Studio 001 TikTok Shop Seller Store Scraper](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h).
7. Inspect the listing photos with OpenAI Vision to preserve physical product details, reject heavy promo overlays, and record which product angles the photos show.
8. Generate a strict-JSON three-asset studio brief with `gpt-4o-mini`.
9. Hold any brief whose motion would reveal an angle no listing photo shows, such as an orbit around a bag that only has a front photo.
10. Route the result to `Production_Queue`, `Manual_Review`, or `Archive`, then send ready-item and batch-summary Slack messages.
11. Catch unhandled failures with an Error Trigger branch that posts node diagnostics to Slack.

## 1. Fetch best sellers with a hard Apify budget cap

Create an n8n **HTTP Header Auth** credential with this header:

```text
Name: Authorization
Value: Bearer YOUR_APIFY_TOKEN
```

Attach it to both Apify HTTP Request nodes. The first node sends a synchronous request to:

```text
POST https://api.apify.com/v2/acts/studio001~tiktok-shop-best-sellers-scraper/run-sync-get-dataset-items
```

Set **Send Body** to JSON and use this expression in **JSON Body**:

```javascript
={{ JSON.stringify({
  categories: $json.categories,
  maxProductsPerCategory: $json.maxProductsPerCategory,
  sortBy: "estimated_gmv",
  minSoldCount: $json.minSoldCount,
  minRating: $json.minRating,
  deduplicateAcrossCategories: true,
  maxConcurrency: 2,
  proxyConfiguration: { useApifyProxy: true },
  maxTotalChargeUsd: $json.bestsellersMaxChargeUsd
}) }}
```

The template sets `bestsellersMaxChargeUsd` to `$0.15`. The HTTP node timeout is `120000` ms. Keeping the cap in the Actor input makes the collection budget explicit instead of relying only on downstream workflow logic.

## 2. Deduplicate and block non-compliant products before AI spend

Read the existing `Production_Queue` tab before calling OpenAI. Compare each incoming `product_id` with IDs already in the sheet, then discard items already queued.

Next, apply the workflow's deterministic compliance filter. It blocks restricted health, supplement, weight-loss, skincare, and medical terms while retaining ordinary fashion terms such as a cream-colored knit sweater. Also validate `primary_image_url` before the item reaches the Vision node.

This order matters: deduplication and compliance checks cost no AI tokens, so they should run before image analysis or brief generation.

## 3. Verify the seller, not just the product

A strong listing can still belong to a weak storefront. The second HTTP Request node enriches each shortlisted product with seller rating, sold count, and catalog depth:

```text
POST https://api.apify.com/v2/acts/studio001~tiktok-shop-seller-store-scraper/run-sync-get-dataset-items
```

Use this JSON Body expression:

```javascript
={{ JSON.stringify({
  storeUrls: $json.sellerIds,
  maxProductsPerStore: 5,
  includeSkuDetails: false,
  sortBy: "top_selling",
  maxConcurrency: 2,
  proxyConfiguration: { useApifyProxy: true },
  maxTotalChargeUsd: $json.storefrontMaxChargeUsd
}) }}
```

The template sets `storefrontMaxChargeUsd` to `$0.10`, giving a combined Apify cap of **$0.25 per run**. Storefronts rated below `4.0` are downgraded from `ready` to `review` later in the workflow.

## 4. Ground the creative brief in the actual listing photo

The Vision node sends the primary listing photo plus up to three gallery photos to `gpt-4o-mini` with low image detail and a 400-token limit. It asks for raw JSON containing:

- `verifiedMustKeepDetails`: two to four visible physical details in the primary photo, such as hardware, handles, stitching, or collar shape.
- `verifiedColorway`: the observed color and surface finish.
- `hasPromoOverlayClutter`: whether heavy text, watermarks, collages, or before-and-after graphics obscure the product in the primary photo.
- `visualCleanlinessScore`: a 0-100 score for the primary photo, with `65` as the clean-image threshold.
- `firstFrameAnchor`: a visual reference for checking the first generated frame against the real SKU.
- `referenceViews`: for each photo, the product faces it clearly shows (`front`, `back`, `side`, `top`, `bottom`, `interior`). A reply without it counts as front only.

Items with cluttered images or missing physical details bypass normal brief generation and go to manual review.

The brief-generation node also uses `gpt-4o-mini`, with JSON output enabled and temperature `0.3`. It produces a three-asset brief containing a face card, an everyday background, and a product-composite prompt. Separate motion fields include `cameraMove`, `subjectAction`, and `mustKeep`, so image fidelity checks are not buried in one long prompt. The prompt also receives the photographed angles and asks for `revealedAngles`, every product face the clip shows at any moment.

### Hold motions that reveal an unphotographed angle

A test clip can match the listing photo on its first and last frames while the video model invents the back or the inside of the product in between. The parser therefore compares `revealedAngles`, plus orbit, turntable, rotation, and open or unzip cues in `cameraMove` and `subjectAction`, with the angles the listing photos cover. For a bag with only a front-facing photo, a slow push-in stays `ready`, while a 360-degree orbit goes to `Manual_Review` as `UNREFERENCED_ANGLE_IN_MOTION:back/side` and unzipping the bag goes there as `UNREFERENCED_ANGLE_IN_MOTION:interior`. The row stays there until someone adds a reference photo for that angle or picks a motion that stays within the existing photos. The batch summary counts these rows separately.

Fixture tests for these cases run the workflow's own Code, If, and Switch logic without credentials:

```bash
node --test "tests/**/*.test.mjs"
```

Every queued brief includes an AIGC disclosure reminder. Editors still need to enable TikTok's AI-generated-content label and verify that the rendered product matches the physical SKU.

## 5. Route outcomes and failures explicitly

Create one Google Sheet with these tabs:

- `Production_Queue`: clean, compliant, ready-to-produce briefs.
- `Manual_Review`: low-rated storefronts, uncertain image fidelity, missing product details, or motion that reveals an angle no listing photo covers.
- `Archive`: skipped items and audit history.

Replace `YOUR_GOOGLE_SHEET_ID` and `YOUR_SLACK_CHANNEL_ID`, then connect Google Sheets, OpenAI, and Slack credentials. The workflow appends each result to its destination tab, sends Slack alerts for ready items, and posts one batch summary after the product loop. An Error Trigger branch catches workflow failures and sends the failing node diagnostics to the same operations channel.

## Run it

The fastest starting point is the [free n8n template](https://n8n.io/workflows/24493-build-tiktok-shop-ugc-shot-briefs-with-apify-openai-and-google-sheets/). Import it, attach the four credentials, replace the Sheet and Slack placeholders, then run manually with a small category and item limit before enabling the twice-weekly schedule.

The editable workflow JSON is also available in the [Studio 001 Apify Clients repository](https://github.com/studio001inc/studio001-apify-clients/blob/main/n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json).
