# Studio 001: Apify クライアント、MCP 設定、Clay、n8n、AI スキル

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001?fpr=fp2m8h)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-9%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

**Studio 001 のゼロブラウザ・従量課金 (Pay-Per-Event) Apify API 13選 + Wave-5 バーティカルスイート**（`Verified Developer`）向け公式クライアント集です。**Claude Desktop & Cursor 用 MCP 設定**（`https://mcp.apify.com?tools=actors,docs,tasks` のハブと Actor ごとの `mcp.apify.com` サーバー）、**即インポート可能な n8n ワークフロー 9種**、**Clay B2B HTTP / GTM ウォーターフォールレシピ**、**Python パイプライン**、[`llms.txt`](./llms.txt)、および **AI エージェントスキル (`SKILL.md`)** を収録しています。

すべての Studio 001 Actor は重い `2,048–4,096 MB` の Playwright コンテナを廃止し、直接 RPC/HTTP JSON 通信（標準 `128–256 MB` RAM、Reels 音声文字起こしのみ `1,024 MB`）、**起動費 `$0.00005`**、**失敗・空結果ターゲットは `$0` 課金**、`maxTotalChargeUsd` による厳格なコスト上限を実現しています。

> **`#4` Email Validator & B2B Email Finder (2026-12-16):** 構文、使い捨てドメイン、DoH による `MX/SPF/DMARC` を確認し、これらの結果は `$0` です。Apify は送信 25 番ポートを塞いでおり Studio 001 は SMTP リレーを運用していないため、メールボックスの確認はご自身の `smtpRelayUrl` を渡した場合だけ行います。リレーで確認できた結果のみ Free/Bronze `$0.00075` から Gold+ `$0.00049`（`$0.49–$0.75/1K`）で課金されます。

---

## 主なユースケースと特長

- **B2B リード獲得 & CRM 衛生管理**: Similarweb トラフィック (`#11`) → AI検索 AEO 可視性 (`#12`) → ATS 求人シグナル (`#9`) → 構文と MX/SPF/DMARC によるメール検査 (`#4`、`$0`) を Clay / n8n で完全自動化。
- **EC マーケットインテリジェンス (米国 TikTok Shop & 韓国 EC)**: TikTok Shop US (`#13`) および Wave-5 ベストセラー・出品者ストア (`#14`, `#15`)、OliveYoung (`#7`)、Coupang (`#8`)、Naver (`#6`) を軽量取得。
- **競合広告・検索・動画 RAG**: Google 広告透明性センター Direct-RPC (`#5`)、Google ホテル OTA 最安値比較 (`#1`)、YouTube 字幕・チャプター RAG (`#2`)、Instagram Reels フック抽出 (`#3`)。
- **MCP と同期実行 API**: すべての Actor は `https://mcp.apify.com?tools=studio001/<slug>` でツール `studio001--<slug>` として使えます。`Authorization: Bearer` ヘッダーを付けて `run-sync-get-dataset-items` を 1 回呼び出せば、実行完了後にデータセットの結果をそのまま受け取れます。

---

## 全 Actor カタログ

| # | Actor & Store URL | ステータス | カテゴリ | RAM | 単価 (Free/Bronze → Gold) |
|---:|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) | **Live** | 旅行 / AI | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api?fpr=fp2m8h) | **Live** | 動画 / RAG | `256 MB` | `$0.002` → `$0.0012` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) | **Live** | SNS / AI | `1,024 MB` | `$0.005` → `$0.0038` (61秒を超えると開始1分ごとに `+$0.003`) |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) | **Live** | リード生成 | `128 MB` | **`$0`**（構文と MX/SPF/DMARC。SMTP 検査は自前のリレー使用時のみ: `$0.75/1K` → `$0.49/1K`） |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h) | **Live** | 広告分析 | `256 MB` | `$0.001` → `$0.0007` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper?fpr=fp2m8h) | **Live** | 韓国 SNS | `256 MB` | `$0.002` → `$0.0014` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | **Live** | 韓国美容 EC | `256 MB` | `$0.00099` → `$0.00079` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | **Live** | 韓国 EC | `256 MB` | 検索 `$0.002`→`$0.0014` / 詳細 `$0.007`→`$0.0055` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api?fpr=fp2m8h) | **Live** | 求人 / B2B | `256 MB` | `$0.002` → `$0.0012` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api?fpr=fp2m8h) | **Live** | クリエイター | `256 MB` | `$0.0025` → `$0.0015` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api?fpr=fp2m8h) | **Live** | 分析 / MCP | `256 MB` | `$0.012` → `$0.009` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor?fpr=fp2m8h) | **Live** | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h) | **Live** | 米国 EC / MCP | `256 MB` | 一覧 `$0.003`→`$0.0024` / 詳細 `$0.006`→`$0.0045` |

**TikTok Shop と Google Trends の Actor:**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) — 米国カテゴリ別ベストセラー順位と販売推移
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) — 出品者ストア全商品カタログ・在庫・評価取得
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api?fpr=fp2m8h) — ゼロブラウザで検索トレンド・急上昇クエリ・地域需要を取得

---

## クイックスタート

### 1. Claude Desktop / Cursor MCP 設定 ＋ Published Tasks 活用ヒント
- **Claude Desktop**: [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json) を設定フォルダにコピーし、`YOUR_APIFY_API_TOKEN` を置き換えます。
- **Cursor**: [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json) を `.cursor/mcp.json` にコピーします。
- **Published Tasks 発見のヒント**: `https://mcp.apify.com?tools=actors,docs,tasks` を指定すると、ストア上で公開済みの **Published Tasks**（検証済みパラメータプリセット）をエージェントが自動検出できます。

### 2. n8n ワークフロー & Clay 連携
- **n8n テンプレート 9種** ([`n8n/README.md`](./n8n/README.md)): TikTok Shop US ベストセラー監視、Google 広告クリエイティブ差分検知、`$0.49/1K` B2B メール CRM クレンジングなど即利用可能。
- **Clay HTTP API テンプレート** ([`clay/README.md`](./clay/README.md) & [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): `#4, #5, #9, #11, #13` のコピペ用 JSON リクエストを収録。
- **技術チュートリアル** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): TikTok Shop US、Google 広告 Direct-RPC、`$1/1K` 未満のメール検証ガイド。

### 3. Python サンプル
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python run_sync_demo.py --actor email --email "security@stripe.com"
```

---

## カスタム B2B パイプライン & エンタープライズ導入のご相談

専用スクレイパー開発、プライベートプロキシ構成、Clay / n8n エンタープライズ自動化のご相談は以下までご連絡ください。

- **メール:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify ストア:** [`https://apify.com/studio001`](https://apify.com/studio001?fpr=fp2m8h)
- **ライセンス:** [MIT License](./LICENSE)
