# Studio 001 — Apify 客户端、Standby REST & MCP 套件、Clay、n8n 与 AI 技能

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001)
[![MCP Ready](https://img.shields.io/badge/MCP-11%20Standby%20%2Fmcp%20%2B%20Hub-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-8%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

**Studio 001 无浏览器（Zero-Browser）按事件计费（Pay-Per-Event）13 款 Apify API + Wave-5 垂直套件**（`Verified Developer`）官方客户端集成中心。包含开箱即用的 **Claude Desktop 与 Cursor MCP 配置**（`https://mcp.apify.com?tools=actors,docs,tasks` + **11 个实时 Standby `/mcp` 接口**）、**8 个可直接导入的 n8n 工作流模板**、**Clay B2B HTTP 与 GTM 瀑布流配方**、**Python 管道脚本**、[`llms.txt`](./llms.txt) 以及 **AI Agent 技能文件（`SKILL.md`）**。

所有 Studio 001 Actor 均使用直接 RPC/HTTP JSON 通信替代笨重的 `2,048–4,096 MB` Playwright 浏览器容器（默认仅 `128–256 MB` 内存），启动费低至 **`$0.00005`**，**失败/空结果/被拦截目标 `$0` 计费**，并支持通过 `maxTotalChargeUsd` 设定严格预算上限。

> **最新定价亮点（`#4 B2B Email Finder & Verifier`）：** 可送达 B2B 邮箱验证现已降至 **`$0.49–$0.75/1K`**（Free/Bronze `$0.00075` → Gold+ `$0.00049`，无效/退信邮箱 `$0` 计费），比 ZeroBounce、NeverBounce 和 BounceVerify 便宜 70–85%。

---

## 核心应用场景与优势

- **B2B 获客与 CRM 清洗**：通过 Clay 与 n8n 串联 Similarweb 流量（`#11`）→ AI 搜索 AEO 品牌曝光（`#12`）→ ATS 招聘信号（`#9`）→ 语法与 MX/SPF/DMARC 邮箱检查（`#4`，`$0`）。
- **跨境电商情报（美国 TikTok Shop & 韩国电商）**：无浏览器抓取 TikTok Shop 美国站商品/评论/卖家（`#13`）及 Wave-5 热销榜与店铺套件（`#14`, `#15`），外加 OliveYoung（`#7`）、Coupang（`#8`）、Naver（`#6`）。
- **竞品广告、酒店比价与视频 RAG**：Google Ads 透明度中心 Direct-RPC（`#5`）、Google Hotels 多平台最低价监控（`#1`）、YouTube 字幕章节 Markdown（`#2`）与 Instagram Reels 3.5 秒开头钩子提取（`#3`）。
- **11 个实时 Standby `/mcp` + `/api/run` 接口**：无需冷启动，AI Agent 可同步毫秒级调用。

---

## 完整 Actor 目录（`#1–#13` 与 `Wave-5` 即将上线）

| # | Actor 与商店链接 | 发布状态 | 分类 | 内存 | 单价 (Free/Bronze → Gold) | Standby `/mcp` 工具 |
|---:|---|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor) | **Live** | 旅游 / AI | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) | `search_google_hotels` |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api) | **Live** | 视频 / RAG | `256 MB` | `$0.002` → `$0.0012` | `extract_youtube_transcript` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor) | **Live** | 社交 / AI | `1,024 MB` | `$0.005` → `$0.0038`（超过 61 秒后每开始 1 分钟 `+$0.003`） | *Batch / Hub* |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier) | **Live** | 线索开发 | `128 MB` | **`$0`**（语法与 MX/SPF/DMARC；仅在自备 SMTP 中继时检查邮箱：`$0.75/1K` → `$0.49/1K`） | `verify_b2b_email` |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc) | **Live** | 广告情报 | `256 MB` | `$0.001` → `$0.0007` | `search_google_ads_transparency` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper) | **Live** | 韩国社交 | `256 MB` | `$0.002` → `$0.0014` | `search_naver_blog_cafe` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api) | **Live** | 韩国美妆 | `256 MB` | `$0.0025` → `$0.0018` | `search_oliveyoung_products` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api) | **Live** | 韩国电商 | `256 MB` | 搜索 `$0.002`→`$0.0014` / 详情 `$0.007`→`$0.0055` | *Batch / Hub* |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api) | **Live** | 招聘 / B2B | `256 MB` | `$0.002` → `$0.0012` | `search_ats_jobs` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api) | **Live** | 创作者 | `256 MB` | `$0.0025` → `$0.0015` | `search_youtube_channels` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api) | **Wave-4** *(2026-11-30 上线)* | 营销分析 | `256 MB` | `$0.012` → `$0.009` | `analyze_similarweb_domain` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor) | **Wave-4** *(2026-11-30 上线)* | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` | `check_ai_search_visibility` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api) | **Wave-4** *(2026-11-30 上线)* | 美国电商 | `256 MB` | 列表 `$0.003`→`$0.0024` / 详情 `$0.006`→`$0.0045` | `scrape_tiktok_shop` |

**Wave-5 即将上线的垂直套件（`2026-12-01` 发布）：**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper) — 美国站类目畅销榜排名与销量增长追踪
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper) — 卖家店铺全量商品目录、评分与库存监控
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api) — 无浏览器获取搜索趋势曲线、飙升关键词与地区热度

---

## 快速开始 (Quickstart)

### 1. Claude Desktop / Cursor MCP 配置与 Published Tasks 发现技巧
- **Claude Desktop**：复制 [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) 并替换 `YOUR_APIFY_API_TOKEN`。
- **Cursor**：将 [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) 复制为 `.cursor/mcp.json`。
- **Published Tasks 技巧**：连接 **`https://mcp.apify.com?tools=actors,docs,tasks`**，即可让 AI Agent 自动发现每个 Apify Store 页面中已发布的 **Published Tasks**（经过验证的示例参数预设），无需猜测输入结构。

### 2. n8n 工作流、Clay 与技术教程
- **8 个 n8n 模板**（[`n8n/README.md`](./n8n/README.md)）：TikTok Shop 美国热销榜监控（Google Sheets + Slack）、Google Ads 竞品创意每周对比（Notion + Slack）、`$0.49/1K` B2B 邮箱清洗同步 CRM 等。
- **Clay HTTP API 模板**（[`clay/README.md`](./clay/README.md) 与 [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)）：提供 `#4, #5, #9, #11, #13` 即复制即用的列请求模板。
- **实战教程**（[`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)）：TikTok Shop US 无浏览器采集、Google Ads Direct-RPC、低于 `$1/1K` 的 B2B 邮箱验证。

### 3. Python 命令行示例
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python standby_realtime_demo.py --actor email --email "security@stripe.com"
```

---

## 定制 B2B 数据管道与企业级集成咨询

需要定制无浏览器采集器、私有 Port-25 / 代理管道，或 Clay / n8n 企业级自动化方案？

- **联系邮箱：** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify 商店主页：** [`https://apify.com/studio001`](https://apify.com/studio001)
- **开源协议：** [MIT License](./LICENSE)
