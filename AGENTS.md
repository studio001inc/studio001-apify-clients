# Studio 001 Apify Clients (`studio001inc/studio001-apify-clients`) — Repo Rules

Public distribution kit for Studio 001's 55+ zero-browser Apify Actors (`https://apify.com/studio001`): n8n workflow templates, Clay HTTP recipes, Python/TS clients, and tutorials.

## 1. Canonical Identity & URLs (NEVER regress to `yeongjunyoo`)
- **GitHub Org & Repo:** `https://github.com/studio001inc/studio001-apify-clients`
- **Umbrella MCP & Storefront:** `https://github.com/studio001inc/studio001-agent-tools` · `https://studio001inc.github.io/studio001-agent-tools/`
- **Apify Store Profile:** `https://apify.com/studio001`
- **Privacy Hygiene:** Never commit API tokens, personal credentials, or local filesystem paths.

## 2. Mandatory n8n Template Quality Gate
Before committing or submitting any workflow JSON under `n8n/`:
1. Run `py -X utf8 scripts/validate_n8n_templates.py` and require **100% PASS (0 overlap warnings, 0 errors)**.
2. Match n8n Creator Portal `#13868` sticky-note standard: yellow overview sticky + grey (`color: 7`) group stickies with generous node spacing (`H3` headings, zero sticky/node overlap), realistic `maxTotalChargeUsd` budget cap, and an `Error Trigger` branch.
3. Keep all Actor calls pointing to verified live `studio001/*` Actors and link back to `https://studio001inc.github.io/studio001-agent-tools/`.
