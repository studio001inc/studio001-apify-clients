# n8n Official Creator Portal Submission Copy — Templates #2 & #3

Ready-to-paste submission metadata for the n8n Creator Portal (following the approved `#24147` template standard to reach **3 published templates -> n8n Verified Creator**).

---

## Template #2: Competitor Hiring, Tech Stack & HN Buzz Radar

- **Workflow JSON:** [`n8n/competitor_hiring_techstack_hn_radar.json`](./competitor_hiring_techstack_hn_radar.json)
- **Node Count:** `25` nodes (`21` operational + `4` `stickyNote` stage guides, `24` edges)
- **Creator Portal Title:** `Track competitor hiring, tech stack changes & HN buzz with Apify, OpenAI & Slack`
- **Suggested Categories:** `Marketing`, `Sales`, `AI`
- **Suggested Tags:** `competitive-intelligence`, `apify`, `openai`, `slack`, `google-sheets`, `hiring-signals`, `tech-stack`, `hacker-news`
- **Credentials Required:** `HTTP Header Auth` (Apify API token), `Google Sheets OAuth2`, `OpenAI API`, `Slack OAuth2`

### Creator Portal Description (Copy-Paste Markdown)

```markdown
### Who is this for?
Product marketing managers (PMMs), competitive intelligence teams, founders, and RevOps leads who want an automated weekly radar tracking what competitors are **hiring for**, what **technologies they add or remove**, and when they **spike on Hacker News** — without manually checking career portals or paying for expensive browser-based monitoring suites.

### What problem does it solve?
Competitor signals are scattered across enterprise ATS portals (Workday, SmartRecruiters, Workable), website source code/DNS records, and developer forums like Hacker News. This workflow pulls all three feeds in parallel using zero-browser, `$0`-proxy Apify APIs, calculates hiring velocity and week-over-week tech-stack deltas, synthesizes an executive threat brief with OpenAI, and alerts your team in Slack only when a competitor makes a high-threat move.

### How it works (3 Stages)
1. **Stage 1 — Watchlist Intake & Parallel Multi-Source Collection:**
   - Runs every **Monday at 8:00 AM** (or on demand via **Manual Test Trigger**).
   - Reads your competitor watchlist from Google Sheets (`Watchlist` tab) and fans out in parallel to three Pay-Per-Event Studio 001 Apify Actors (each hard-capped via `maxTotalChargeUsd`, totaling `<= $0.50`/run):
     - **Enterprise ATS Jobs API** (`studio001/enterprise-ats-workday-smartrecruiters-api`): pulls recent Workday CXS, SmartRecruiters, and Workable openings matching your target keywords.
     - **Website Tech Stack, DNS & WHOIS Profiler** (`studio001/website-tech-stack-whois-profiler`): detects 65+ live technologies, email provider, DMARC policy, TLS expiry, and `/llms.txt` AI readiness.
     - **Hacker News Show HN & Hiring Intel API** (`studio001/hacker-news-show-hiring-intel-api`): tracks recent HN stories, Show HN launches, points, and comment velocity.
2. **Stage 2 — Signal Fusion, Tech-Stack Delta & AI Threat Brief:**
   - Merges all three feeds and computes per-competitor hiring velocity (`surge` / `active` / `quiet`), added/removed technologies compared against `baselineTechStack`, and Hacker News momentum.
   - Loops each competitor through **OpenAI (`gpt-4o-mini`, JSON mode)** to generate a structured executive brief: `threatLevel` (`high` / `medium` / `low`), `threatScore`, `executiveSummary`, `keyMoves`, and a concrete `recommendedAction`.
3. **Stage 3 — Priority Routing & Ops Error Handling:**
   - **High Threat:** Logs the full brief to `High_Threat_Log` in Google Sheets and sends an instant formatted executive alert to Slack.
   - **Medium Threat:** Appends a row to `Weekly_Digest` for weekly leadership review.
   - **Low Activity:** Archives the snapshot in `Archive` to preserve historical baselines.
   - **Error Trigger:** Posts node-level failure diagnostics to your ops Slack channel.

### Setup Instructions (4 minutes)
1. **Create an Apify HTTP Header Auth credential** in n8n:
   - **Name:** `Authorization`
   - **Value:** `Bearer YOUR_APIFY_TOKEN` (from Apify Console → Settings → API & Integrations)
   - Select this credential on **Fetch Enterprise ATS Hiring**, **Profile Tech Stack, DNS & llms.txt**, and **Fetch Hacker News Mentions**.
2. **Connect Google Sheets, OpenAI, and Slack** credentials.
3. **Create your Google Sheet** with four tabs: `Watchlist`, `High_Threat_Log`, `Weekly_Digest`, and `Archive`. In `Watchlist`, add headers:
   - `company` | `domain` | `atsSlug` | `brandQuery` | `baselineTechStack`
   - Example `atsSlug` formats: `workday:adobe:wd5:external_experienced`, `smartrecruiters:BoschGroup`, `workable:blueground`.
4. **Replace placeholders** (`YOUR_GOOGLE_SHEET_ID` and `YOUR_SLACK_CHANNEL_ID`) and customize `roleKeywords`, `lookbackHours`, and `companyContext` in **Radar Configuration**.

### How to Customize
- **Tracking startups on Greenhouse, Lever, or Ashby?** Swap the URL in **Fetch Enterprise ATS Hiring** to `https://api.apify.com/v2/acts/studio001~ats-jobs-direct-api/run-sync-get-dataset-items` — it uses the exact same `boards` schema (`greenhouse:stripe`, `lever:spotify`, `ashby:openai`).
- **Adjust budget caps:** Edit `maxTotalChargeUsd` inside the three HTTP Request JSON bodies to bound every weekly run to the exact cent.
```

---

## Template #3: Trending GitHub Founders -> Verified B2B Email & AI Outreach

- **Workflow JSON:** [`n8n/github_b2b_email_verifier_ai_outreach.json`](./github_b2b_email_verifier_ai_outreach.json)
- **Node Count:** `31` nodes (`27` operational + `4` `stickyNote` stage guides, `30` edges)
- **Creator Portal Title:** `Enrich trending GitHub founders with verified B2B emails & AI outreach via Apify & OpenAI`
- **Suggested Categories:** `Sales`, `AI`, `Marketing`
- **Suggested Tags:** `lead-generation`, `b2b-outreach`, `github-trending`, `email-verification`, `apify`, `openai`, `gmail`, `slack`, `google-sheets`
- **Credentials Required:** `HTTP Header Auth` (Apify API token), `Google Sheets OAuth2`, `OpenAI API`, `Gmail OAuth2`, `Slack OAuth2`

### Creator Portal Description (Copy-Paste Markdown)

```markdown
### Who is this for?
Developer-tool founders, technical B2B sales / GTM engineers, VC sourcing teams, and DevRel leads who want to discover breakout open-source projects on **GitHub Trending**, verify deliverable B2B founder/project contact emails before sending anything, and queue hyper-relevant **Gmail drafts** with zero bounce waste.

### What problem does it solve?
Most GitHub outbound workflows blast unverified or disposable emails, waste enrichment credits on personal mirrors/package links, and send generic AI spam. This workflow deduplicates against your CRM, resolves real project website domains, runs parallel live tech-stack + **SMTP/MX email verification** (`$0.49–$0.75/1K`, `$0` charged on invalid/bounced/disposable addresses), enforces a **strict Deliverability Gate**, and creates human-in-the-loop **Gmail Drafts** referencing real star velocity, languages, and live stack signals.

### How it works (3 Stages)
1. **Stage 1 — GitHub Trending Discovery, CRM Deduplication & Homepage Resolution:**
   - Runs every **Tuesday at 9:00 AM** (or via **Manual Test Trigger**).
   - Queries **GitHub Trending Repos Intel API** (`studio001/github-trending-repos-intel-api`, `$0` proxy) across your chosen programming languages (`python`, `typescript`, `rust`, `go`) and `minStarsInPeriod` threshold.
   - Deduplicates against previously logged `repo_full_name` entries in your Google Sheets `Hot_Leads` tab.
   - Runs a direct-repo lookup on net-new repos to pull each project's real `homepage`, `topics`, and `license`.
2. **Stage 2 — Parallel Tech-Stack Profiling, SMTP/MX Verification & Deliverability Gate:**
   - Extracts clean company/project domains (automatically filtering out `github.com`, `pypi.org`, `npmjs.com`, `docs.rs`, `huggingface.co`, etc.).
   - Enriches project domains in parallel via **Website Tech Stack & WHOIS Profiler** (`studio001/website-tech-stack-whois-profiler`) and **B2B Email Finder & SMTP/MX Verifier** (`studio001/b2b-email-finder-smtp-mx-verifier`).
   - **Deliverability Gate:** Strictly passes ONLY verified deliverable non-disposable emails (`valid` by default; `catch_all_found` opt-in via `allowCatchAll`). Risky, unverified, or missing-email projects are routed cleanly to your `Manual_Review` tab.
3. **Stage 3 — AI ICP Scoring, Gmail Drafts, Tier Routing & Error Ops:**
   - Loops each verified founder through **OpenAI (`gpt-4o-mini`, JSON mode)** to compute an `icp_score` (`0–100`), `tier` (`hot` / `warm` / `skip`), `fit_reasons`, and a concise 3-sentence technical outreach email.
   - **Hot (`>= 75`):** Logs to `Hot_Leads` CRM Sheet → creates a ready-to-review **Gmail Draft** addressed to the verified email → alerts your sales Slack channel.
   - **Warm (`50–74`):** Appends to `Watchlist` Sheet.
   - **Skip (`< 50`):** Archives in `Archive` Sheet so it isn't re-processed.
   - **Error Trigger:** Alerts your ops Slack channel with the exact failing node and error message.

### Setup Instructions (4 minutes)
1. **Create an Apify HTTP Header Auth credential** in n8n:
   - **Name:** `Authorization`
   - **Value:** `Bearer YOUR_APIFY_TOKEN` (from Apify Console → Settings → API & Integrations)
   - Select this credential on all four Apify HTTP Request nodes.
2. **Connect Google Sheets, OpenAI, Gmail, and Slack** credentials.
3. **Create your Google Sheet** with four tabs: `Hot_Leads`, `Watchlist`, `Manual_Review`, and `Archive`.
4. **Replace placeholders** (`YOUR_GOOGLE_SHEET_ID` and `YOUR_SLACK_CHANNEL_ID`) and customize `targetLanguages`, `minStarsInPeriod`, `allowCatchAll`, `hotScoreThreshold`, and `icpDescription` in **Outreach Configuration**.

### Cost & Safety Guardrails
- **Hard Spend Caps:** Every Apify HTTP call carries an explicit `maxTotalChargeUsd` ceiling (`$0.47` maximum combined spend per weekly run).
- **Zero Bounce Billing:** Invalid, syntax-broken, disposable, or no-MX domains cost **`$0`** on the B2B Email Verifier.
- **Human-in-the-Loop Outreach:** Creates **Gmail Drafts** rather than auto-sending cold emails so your team can review and personalize every hot lead before hitting send.
```
