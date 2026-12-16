# Studio 001 — Clientes Apify, Standby REST & MCP, Clay, n8n y Skills de IA

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001)
[![MCP Ready](https://img.shields.io/badge/MCP-11%20Standby%20%2Fmcp%20%2B%20Hub-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-8%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

Kit oficial de integración externa para las **13 APIs Pay-Per-Event sin navegador (Zero-Browser) de Studio 001 + Suites Verticales Wave-5** (`Verified Developer` en Apify). Incluye **configuraciones MCP listas para copiar en Claude Desktop y Cursor** (`https://mcp.apify.com?tools=actors,docs,tasks` + **11 endpoints Standby `/mcp` en tiempo real**), **8 plantillas importables de n8n**, **recetas HTTP y waterfalls para Clay**, **pipelines en Python**, [`llms.txt`](./llms.txt) y una **Skill para agentes de IA (`SKILL.md`)**.

Cada Actor reemplaza contenedores Playwright de `2,048–4,096 MB` por transporte directo RPC/HTTP JSON (`128–256 MB` de RAM por defecto), **`$0.00005`** por inicio de ejecución, **`$0` en objetivos fallidos o vacíos**, y límite estricto mediante `maxTotalChargeUsd`.

> **Nuevo precio destacado (`#4 B2B Email Finder & Verifier`):** Verificación de correos B2B entregables desde **`$0.49–$0.75/1K`** (`$0.00075` Free/Bronze → `$0.00049` Gold+, `$0` en inválidos/rebotados), superando en precio a ZeroBounce, NeverBounce y BounceVerify.

---

## Casos de Uso y Ventajas Clave

- **Outbound B2B e Higiene CRM**: Tráfico Similarweb (`#11`) → visibilidad en respuestas IA/AEO (`#12`) → señales de contratación ATS (`#9`) → validación de correos por sintaxis y MX/SPF/DMARC (`#4`, `$0`) en Clay y n8n.
- **Inteligencia E-Commerce (TikTok Shop US y Corea)**: Productos, reseñas y vendedores en TikTok Shop US (`#13`) + Wave-5 (`#14`, `#15`), además de OliveYoung (`#7`), Coupang (`#8`) y Naver (`#6`).
- **Espionaje de Anuncios, Hoteles y RAG de Video**: Google Ads Transparency Direct-RPC (`#5`), comparador multi-OTA en Google Hotels (`#1`), transcripciones y capítulos de YouTube (`#2`) y hooks de Instagram Reels (`#3`).
- **11 Endpoints Standby `/mcp` + `/api/run`**: Respuesta síncrona sin cold-start para agentes Claude, Cursor y Codex.

---

## Catálogo Completo de Actores (`#1–#13` + `Wave-5`)

| # | Actor & Store URL | Estado | Categoría | RAM | Tarifa (Free/Bronze → Gold) | Herramienta `/mcp` |
|---:|---|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor) | **Live** | Viajes / IA | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) | `search_google_hotels` |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api) | **Live** | Video / RAG | `256 MB` | `$0.002` → `$0.0012` | `extract_youtube_transcript` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor) | **Live** | Social / IA | `1,024 MB` | `$0.005` → `$0.0038` (`+$0.003` por minuto iniciado tras 61 s) | *Batch / Hub* |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier) | **Live** | Lead Gen | `128 MB` | **`$0`** (sintaxis, MX/SPF/DMARC; verificación SMTP solo con tu propio relay: `$0.75/1K` → `$0.49/1K`) | `verify_b2b_email` |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc) | **Live** | Ads Intel | `256 MB` | `$0.001` → `$0.0007` | `search_google_ads_transparency` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper) | **Live** | Social / KR | `256 MB` | `$0.002` → `$0.0014` | `search_naver_blog_cafe` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api) | **Live** | K-Beauty | `256 MB` | `$0.0025` → `$0.0018` | `search_oliveyoung_products` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api) | **Live** | E-Commerce KR | `256 MB` | `$0.002`→`$0.0014` / `$0.007`→`$0.0055` | *Batch / Hub* |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api) | **Live** | Empleos B2B | `256 MB` | `$0.002` → `$0.0012` | `search_ats_jobs` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api) | **Live** | Creadores | `256 MB` | `$0.0025` → `$0.0015` | `search_youtube_channels` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api) | **Wave-4** *(Publicación 2026-11-30)* | Marketing | `256 MB` | `$0.012` → `$0.009` | `analyze_similarweb_domain` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor) | **Wave-4** *(Publicación 2026-11-30)* | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` | `check_ai_search_visibility` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api) | **Wave-4** *(Publicación 2026-11-30)* | E-Commerce US | `256 MB` | `$0.003`→`$0.0024` / `$0.006`→`$0.0045` | `scrape_tiktok_shop` |

**Próximas Suites Verticales Wave-5 (Publicación `2026-12-01`):**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper) — Rankings y velocidad de ventas por categoría en EE. UU.
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper) — Catálogo completo, reseñas e inventario por tienda vendedora.
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api) — Tendencias temporales, consultas emergentes y demanda regional sin navegador.

---

## Inicio Rápido (Quickstart)

### 1. Configuración MCP + Descubrimiento de Published Tasks
- **Claude Desktop**: Copia [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) y sustituye `YOUR_APIFY_API_TOKEN`.
- **Cursor**: Copia [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) en `.cursor/mcp.json`.
- **Consejo MCP**: Conecta usando **`https://mcp.apify.com?tools=actors,docs,tasks`** para que tu agente descubra automáticamente las **Published Tasks** (ejemplos preconfigurados verificados) de cada Actor en Apify Store.

### 2. Flujos n8n, Clay y Tutoriales Técnicos
- **8 Plantillas n8n** ([`n8n/README.md`](./n8n/README.md)): Monitor TikTok Shop US (`Google Sheets + Slack`), espía semanal de Google Ads (`Notion + Slack`), limpieza CRM de correos a `$0.49/1K`, enriquecimiento AEO+Similarweb y más.
- **Clay HTTP Pack** ([`clay/README.md`](./clay/README.md) y [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): Plantillas listas para copiar para `#4, #5, #9, #11, #13`.
- **Tutoriales** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): Guías técnicas paso a paso para TikTok Shop US, Google Ads Direct-RPC y verificación B2B bajo `$1/1K`.

### 3. Python CLI
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python standby_realtime_demo.py --actor email --email "security@stripe.com"
```

---

## Pipelines B2B a Medida y Soporte Enterprise

¿Necesitas un scraper sin navegador personalizado, proxies privados Port-25 o integración empresarial en Clay / n8n?

- **Contacto directo:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Perfil en Apify Store:** [`https://apify.com/studio001`](https://apify.com/studio001)
- **Licencia:** [MIT License](./LICENSE)
