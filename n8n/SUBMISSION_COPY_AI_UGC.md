# n8n Official Creator Portal Submission Copy — Template #4

Ready-to-paste submission metadata for the n8n Creator Portal for **Template #4: TikTok Shop US Fashion & Home AI UGC Product Feed Pipeline** (built for authorized US brands, official TikTok Shop affiliates, and compliant AI creative studios).

---

## Video Walkthrough

@[youtube](anIcvIb5dTM)

Watch the 1m 45s architecture walkthrough on YouTube: https://youtu.be/anIcvIb5dTM

## Template #4: TikTok Shop US Fashion & Home AI UGC Product Feed Pipeline

- **Workflow JSON:** [`n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json`](./tiktok_shop_ai_ugc_product_feed_pipeline.json)
- **Node Count:** `36` nodes (`26` operational + `10` `stickyNote` guides incl. `@[youtube](anIcvIb5dTM)`, `29` edges)
- **Creator Portal Title:** `Build TikTok Shop US AI UGC shot briefs with Vision QA, Apify, OpenAI & Google Sheets`
- **Suggested Categories:** `Marketing`, `AI`, `Sales`
- **Suggested Tags:** `tiktok-shop`, `ai-ugc`, `virtual-try-on`, `ecommerce`, `creative-ops`, `apify`, `openai`, `google-sheets`, `slack`
- **Credentials Required:** `HTTP Header Auth` (Apify API token), `Google Sheets OAuth2`, `OpenAI API`, `Slack OAuth2`

### Creator Portal Description (Copy-Paste Markdown)

```markdown
### Who is this for?
Authorized US TikTok Shop brands, official local TikTok Shop affiliates, and compliant AI creative studios who produce **virtual try-on and lifestyle product staging** for **Fashion, Accessories, Luggage & Bags, and Home Goods** — and want to automate Step 1 (compliant product discovery, high-res image asset extraction, storefront quality verification, and structured creative brief generation) without manually scraping listings or risking regulated-category violations.

### What problem does it solve?
Creative teams testing AI-assisted product staging and short-form video workflows waste hours manually hunting for high-GMV visual products, checking whether sellers have reliable storefronts, filtering out restricted supplement/skincare categories (where before-and-after AI claims trigger TikTok Shop enforcement), and translating product listings into consistent **3-Asset Studio Shot Briefs** (`Face Card + Everyday Background + Product`).

This workflow automates the entire Step 1 feed twice a week for **`<= $0.25/run`** using two zero-browser Studio 001 Apify Actors (`256 MB` RAM, Datacenter proxies included) plus OpenAI (`gpt-4o-mini`, strict JSON mode), pushing clean `primary_image_url` assets and production-ready creative briefs straight to **Google Sheets** and **Slack `#ai-ugc-studio`**.

### How it works (3 Stages)
1. **Stage 1 — Compliant Visual-Category Discovery & Queue Deduplication:**
   - Runs every **Monday & Thursday at 8:00 AM** (or on demand via **Manual Test Trigger**).
   - Fetches top US **Womenswear & Underwear**, **Fashion Accessories**, **Luggage & Bags**, and **Home Supplies** best sellers via **TikTok Shop Best Sellers Scraper** (`studio001/tiktok-shop-best-sellers-scraper`, `sortBy: estimated_gmv`, `minSoldCount: 500`, `minRating: 4.3`, hard cap `$0.15/run`) in parallel with your existing `Production_Queue` Google Sheet.
   - Deduplicates previously queued `product_id`s, **strictly blocks regulated health, supplement, weight-loss, skincare, and medical keywords/categories** (while preserving color-safe fashion terms like "cream knit sweater"), verifies valid high-resolution product image URLs (`primary_image_url` / `images[0]`), and ranks shortlisted candidates by **estimated GMV & discount momentum**.
2. **Stage 2 — Storefront Credibility Audit, Multimodal Vision QA & 3-Asset Studio Shot Briefs:**
   - Audits shortlisted sellers via **TikTok Shop Seller Store Scraper** (`studio001/tiktok-shop-seller-store-scraper`, hard cap `$0.10/run`, combined cap **`<= $0.25/run`**) for `shop_rating`, `shop_sold_count`, and `shop_on_sell_product_count`.
   - **Multimodal Vision QA (`gpt-4o-mini` Vision):** Inspects each listing's `primary_image_url` plus up to three gallery photos to extract verified `mustKeep` physical details (handles, hardware, colorway, silhouette), detect promo/text overlay clutter (`visualCleanlinessScore >= 65`), and record which product angles the photos cover (`referenceViews`: front, back, side, top, bottom, interior). Cluttered or detail-missing listings bypass shot-brief generation and route directly to `Manual_Review`.
   - Clean items proceed to **OpenAI (`gpt-4o-mini`, strict JSON mode)** to produce:
     - `productionTier` (`ready` / `review` / `skip`) and `visualFitScore` (`0–100`)
     - `productVisualNotes` (exact silhouette, colorway, and material cues grounded in Vision QA)
     - `faceCardPrompt` (consistent virtual studio model anchor)
     - `backgroundPrompt` (authentic everyday US interior matching category: bedroom mirror, living room, kitchen counter, entryway)
     - `compositeShotPrompt` (ready for image-to-image virtual try-on / staging tools such as Nano Banana 2.1 or GPT-image)
     - **Split Motion Controls:** `cameraMove` (e.g., slow push-in), `subjectAction` (e.g., stationary bag), and `mustKeep` (grounded strictly in verified listing + Vision details; missing `mustKeep` auto-downgrades `ready` → `review`)
     - **Reference-Angle Gate:** `revealedAngles` plus orbit, rotation, and open/unzip cues in `cameraMove`/`subjectAction` are compared with the photographed angles. A motion that would show an angle no listing photo covers, such as an orbit around a bag that only has a front photo, is downgraded `ready` → `review` with `UNREFERENCED_ANGLE_IN_MOTION` until a reference for that angle exists
     - `firstFrameCheck` & `lastFrameCheck` (test-clip frame fidelity anchors before queuing the rest of a new category)
     - `onScreenTextHook` (honest visual/benefit opening hook, zero fabricated claims)
     - `aigcDisclosureNote` (explicit reminder to enable TikTok's official AI-generated content disclosure label and verify real-SKU fidelity before publishing)
   - Posts a concise batch compliance summary to Slack once all items finish looping.
3. **Stage 3 — 3-Tier Production Queue Routing & Ops Error Handling:**
   - **Ready (`ready`):** Appends the complete 3-asset brief + `primary_image_url` to `Production_Queue` in Google Sheets and alerts `#ai-ugc-studio` in Slack.
   - **Review (`review`):** Appends to `Manual_Review` Sheet for human creative/brand sign-off (storefronts rated below `4.0★` and motions that reveal an unphotographed angle are automatically downgraded from `ready` to `review`).
   - **Skip (`skip`):** Logs to `Archive` Sheet for audit history.
   - **Error Trigger:** Posts failing node diagnostics directly to your ops Slack channel.

### Setup Instructions (4 minutes)
1. **Create an Apify HTTP Header Auth credential** in n8n:
   - **Name:** `Authorization`
   - **Value:** `Bearer YOUR_APIFY_TOKEN` (from Apify Console → Settings → API & Integrations)
   - Select this credential on **Fetch US Fashion & Home Best Sellers** and **Verify Seller Storefronts & Catalog Health**.
2. **Connect Google Sheets, OpenAI, and Slack** credentials.
3. **Create your Google Sheet** with three tabs: `Production_Queue`, `Manual_Review`, and `Archive`.
4. **Replace placeholders** (`YOUR_GOOGLE_SHEET_ID` and `YOUR_SLACK_CHANNEL_ID`) and customize `categories`, `minSoldCount`, `minRating`, `studioModelPersona`, and `creativeDirection` in **Studio Feed & Budget Configuration**.

### Compliance & Cost Guardrails
- **Authorized Commerce Only:** Designed strictly for authorized US TikTok Shop sellers, official local affiliates, and compliant creative studios showcasing fashion, accessories, bags, and home goods.
- **Zero Regulated Before/After Ad Drift:** Built-in compliance filter blocks supplements, capsules, gummies, serums, topical creams, weight-loss/detox products, acne/whitening claims, and medical listings before any prompt is generated.
- **Mandatory AIGC Disclosure Reminder:** Every queued brief carries an explicit `aigc_disclosure_note` instructing editors to toggle TikTok's official "AI-generated content" label and verify rendered proportions/colors against the physical product.
- **Hard `$0.25/run` Apify Spend Cap:** `maxTotalChargeUsd` is capped at `$0.15` for `#14 Best Sellers` + `$0.10` for `#15 Seller Storefront` (plus `$0` charges on empty/blocked targets).
```
