# Studio 001: Clientes Apify, configuración MCP, Clay, n8n y Skills de IA

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001?fpr=fp2m8h)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-9%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

Kit oficial de integración externa para las **13 APIs Pay-Per-Event sin navegador (Zero-Browser) de Studio 001 + Suites Verticales Wave-5** (`Verified Developer` en Apify). Incluye **configuraciones MCP listas para copiar en Claude Desktop y Cursor** (`https://mcp.apify.com?tools=actors,docs,tasks` como hub y un servidor `mcp.apify.com` por Actor), **9 plantillas importables de n8n**, **recetas HTTP y waterfalls para Clay**, **pipelines en Python**, [`llms.txt`](./llms.txt) y una **Skill para agentes de IA (`SKILL.md`)**.

Cada Actor reemplaza contenedores Playwright de `2,048–4,096 MB` por transporte directo RPC/HTTP JSON (`128–256 MB` de RAM por defecto), **`$0.00005`** por inicio de ejecución, **`$0` en objetivos fallidos o vacíos**, y límite estricto mediante `maxTotalChargeUsd`.

> **`#4` Email Validator & B2B Email Finder (2026-12-16):** comprueba la sintaxis, los dominios desechables y `MX/SPF/DMARC` por DoH, y esos resultados cuestan `$0`. Apify bloquea el puerto 25 saliente y Studio 001 no opera ningún relay SMTP, así que solo comprueba buzones cuando pasas tu propio `smtpRelayUrl`; los resultados confirmados por ese relay cuestan `$0.00075` Free/Bronze a `$0.00049` Gold+ (`$0.49–$0.75/1K`).

---

## Casos de Uso y Ventajas Clave

- **Outbound B2B e Higiene CRM**: Tráfico Similarweb (`#11`) → visibilidad en respuestas IA/AEO (`#12`) → señales de contratación ATS (`#9`) → validación de correos por sintaxis y MX/SPF/DMARC (`#4`, `$0`) en Clay y n8n.
- **Inteligencia E-Commerce (TikTok Shop US y Corea)**: Productos, reseñas y vendedores en TikTok Shop US (`#13`) + Wave-5 (`#14`, `#15`), además de OliveYoung (`#7`), Coupang (`#8`) y Naver (`#6`).
- **Espionaje de Anuncios, Hoteles y RAG de Video**: Google Ads Transparency Direct-RPC (`#5`), comparador multi-OTA en Google Hotels (`#1`), transcripciones y capítulos de YouTube (`#2`) y hooks de Instagram Reels (`#3`).
- **MCP y API de ejecución síncrona**: cada Actor aparece como la herramienta `studio001--<slug>` en `https://mcp.apify.com?tools=studio001/<slug>`, y una sola llamada HTTP a `run-sync-get-dataset-items` con la cabecera `Authorization: Bearer` lo ejecuta y devuelve los resultados del dataset.

---

## Catálogo Completo de Actores

| # | Actor & Store URL | Estado | Categoría | RAM | Tarifa (Free/Bronze → Gold) |
|---:|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) | **Live** | Viajes / IA | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api?fpr=fp2m8h) | **Live** | Video / RAG | `256 MB` | `$0.002` → `$0.0012` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) | **Live** | Social / IA | `1,024 MB` | `$0.005` → `$0.0038` (`+$0.003` por minuto iniciado tras 61 s) |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) | **Live** | Lead Gen | `128 MB` | **`$0`** (sintaxis, MX/SPF/DMARC; verificación SMTP solo con tu propio relay: `$0.75/1K` → `$0.49/1K`) |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h) | **Live** | Ads Intel | `256 MB` | `$0.001` → `$0.0007` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper?fpr=fp2m8h) | **Live** | Social / KR | `256 MB` | `$0.002` → `$0.0014` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | **Live** | K-Beauty | `256 MB` | `$0.00099` → `$0.00079` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | **Live** | E-Commerce KR | `256 MB` | `$0.002`→`$0.0014` / `$0.007`→`$0.0055` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api?fpr=fp2m8h) | **Live** | Empleos B2B | `256 MB` | `$0.002` → `$0.0012` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api?fpr=fp2m8h) | **Live** | Creadores | `256 MB` | `$0.0025` → `$0.0015` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api?fpr=fp2m8h) | **Live** | Marketing | `256 MB` | `$0.012` → `$0.009` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor?fpr=fp2m8h) | **Live** | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h) | **Live** | E-Commerce US | `256 MB` | `$0.003`→`$0.0024` / `$0.006`→`$0.0045` |

**Actores de TikTok Shop y Google Trends:**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) — Rankings y velocidad de ventas por categoría en EE. UU.
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) — Catálogo completo, reseñas e inventario por tienda vendedora.
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api?fpr=fp2m8h) — Tendencias temporales, consultas emergentes y demanda regional sin navegador.

---

## Inicio Rápido (Quickstart)

### 1. Configuración MCP + Descubrimiento de Published Tasks
- **Claude Desktop**: Copia [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) y sustituye `YOUR_APIFY_API_TOKEN`.
- **Cursor**: Copia [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) en `.cursor/mcp.json`.
- **Consejo MCP**: Conecta usando **`https://mcp.apify.com?tools=actors,docs,tasks`** para que tu agente descubra automáticamente las **Published Tasks** (ejemplos preconfigurados verificados) de cada Actor en Apify Store.

### 2. Flujos n8n, Clay y Tutoriales Técnicos
- **9 Plantillas n8n** ([`n8n/README.md`](./n8n/README.md)): Monitor TikTok Shop US (`Google Sheets + Slack`), espía semanal de Google Ads (`Notion + Slack`), limpieza CRM de correos a `$0.49/1K`, enriquecimiento AEO+Similarweb y más.
- **Clay HTTP Pack** ([`clay/README.md`](./clay/README.md) y [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): Plantillas listas para copiar para `#4, #5, #9, #11, #13`.
- **Tutoriales** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): Guías técnicas paso a paso para TikTok Shop US, Google Ads Direct-RPC y verificación B2B bajo `$1/1K`.

### 3. Python CLI
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python run_sync_demo.py --actor email --email "security@stripe.com"
```

---

## Pipelines B2B a Medida y Soporte Enterprise

¿Necesitas un scraper sin navegador personalizado, proxies privados Port-25 o integración empresarial en Clay / n8n?

- **Contacto directo:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Perfil en Apify Store:** [`https://apify.com/studio001`](https://apify.com/studio001?fpr=fp2m8h)
- **Licencia:** [MIT License](./LICENSE)
