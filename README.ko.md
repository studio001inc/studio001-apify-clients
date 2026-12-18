# Studio 001: Apify 클라이언트, MCP 설정, Clay, n8n, AI 스킬

[English](./README.md) | [한국어](./README.ko.md) | [日本語](./README.ja.md) | [Español](./README.es.md) | [Deutsch](./README.de.md) | [中文](./README.zh.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Apify Verified Developer](https://img.shields.io/badge/Apify-Studio%20001%20Verified-00aa5b)](https://apify.com/studio001?fpr=fp2m8h)
[![MCP Ready](https://img.shields.io/badge/MCP-mcp.apify.com-purple)](./mcp/claude_desktop_config.json)
[![n8n Templates](https://img.shields.io/badge/n8n-9%20Workflows-ff6d5a)](./n8n/README.md)
[![Clay Waterfalls](https://img.shields.io/badge/Clay-HTTP%20%2B%20Waterfalls-blue)](./clay/README.md)

**Studio 001의 제로 브라우저(Zero-Browser) Pay-Per-Event Apify API 13종 + Wave-5 버티컬 스위트**(`Verified Developer`)를 바로 사용할 수 있는 공식 클라이언트 허브입니다. **Claude Desktop & Cursor MCP 설정 파일**(`https://mcp.apify.com?tools=actors,docs,tasks` 허브와 Actor별 `mcp.apify.com` 서버), **즉시 임포트 가능한 n8n 워크플로우 9종**, **Clay B2B HTTP & GTM 워터폴 레시피**, **Python 파이프라인**, [`llms.txt`](./llms.txt), 그리고 **AI 에이전트 스킬(`SKILL.md`)**이 포함되어 있습니다.

모든 Studio 001 Actor는 무거운 `2,048–4,096 MB` Playwright 브라우저 대신 직접 RPC/HTTP JSON 통신(`128–256 MB` RAM 기본; Reels Whisper 오디오 추출만 `1,024 MB`)을 사용하며, 실행 시작비 **`$0.00005`**, **실패·빈 응답·차단 대상 `$0` 과금**, 그리고 `maxTotalChargeUsd` 비용 상한을 지원합니다.

> **`#4` Email Validator & B2B Email Finder (2026-12-16):** 구문, 일회용 도메인, DoH `MX/SPF/DMARC`를 점검하며 이 결과는 `$0`입니다. Apify가 아웃바운드 25번 포트를 막고 Studio 001은 SMTP 중계 서버를 운영하지 않으므로, 메일함 확인은 직접 `smtpRelayUrl`을 넘길 때만 합니다. 중계 서버로 확인된 결과만 `$0.00075`(Free/Bronze)에서 `$0.00049`(Gold+)로 과금됩니다(`$0.49–$0.75/1K`).

---

## 주요 활용 사례 & 핵심 강점

- **B2B 아웃바운드 & GTM 자동화**: Similarweb 트래픽(`#11`) → AI 검색 AEO 노출 분석(`#12`) → ATS 채용 시그널(`#9`) → 구문과 MX/SPF/DMARC 이메일 점검(`#4`, `$0`)까지 Clay 및 n8n으로 무중단 파이프라인 구축.
- **이커머스 마켓 인텔리전스 (한국 & 미국 TikTok Shop)**: 쿠팡(`#8`), 올리브영 글로벌/국내(`#7`), 네이버 블로그·카페(`#6`), 미국 TikTok Shop(`#13`) 및 Wave-5 베스트셀러·셀러 스토어(`#14`, `#15`) 데이터 수집.
- **경쟁사 광고·검색·미디어 분석**: Google Ads 투명성 센터 Direct-RPC(`#5`), Google 호텔 다중 OTA 최저가 비교(`#1`), YouTube 자막·챕터 RAG 마크다운(`#2`), 인스타그램 릴스 3.5초 훅 추출(`#3`).
- **MCP와 동기 실행 API**: 모든 Actor는 `https://mcp.apify.com?tools=studio001/<slug>`에서 `studio001--<slug>` 도구로 쓸 수 있고, `Authorization: Bearer` 헤더를 붙여 `run-sync-get-dataset-items`를 한 번 호출하면 실행이 끝난 뒤 데이터셋 결과를 그대로 받습니다.

---

## 전체 Actor 카탈로그

| # | Actor & Store 링크 | 상태 | 카테고리 | RAM | 요금 (Free/Bronze → Gold) |
|---:|---|---|---|---|---|
| 1 | [**Google Hotels Multi-OTA Monitor**](https://apify.com/studio001/google-hotels-multi-ota-monitor?fpr=fp2m8h) | **Live** | 여행 / AI | `256 MB` | `$0.003` → `$0.002` (`+$0.001` OTA) |
| 2 | [**YouTube Transcript & Chapters Pro API**](https://apify.com/studio001/youtube-transcript-chapters-pro-api?fpr=fp2m8h) | **Live** | 영상 / RAG | `256 MB` | `$0.002` → `$0.0012` |
| 3 | [**Instagram Reels AI Transcript & Hook Extractor**](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) | **Live** | 소셜 / AI | `1,024 MB` | `$0.005` → `$0.0038` (61초 넘으면 시작된 1분마다 `+$0.003`) |
| 4 | [**Bulk Email Validator & B2B Email Finder**](https://apify.com/studio001/b2b-email-finder-smtp-mx-verifier?fpr=fp2m8h) | **Live** | 리드젠 | `128 MB` | **`$0`** (구문과 MX/SPF/DMARC, SMTP 점검은 자체 중계 서버를 줄 때만 `$0.75/1K` → `$0.49/1K`) |
| 5 | [**Google Ads Transparency Direct-RPC**](https://apify.com/studio001/google-ads-transparency-direct-rpc?fpr=fp2m8h) | **Live** | 광고 인텔 | `256 MB` | `$0.001` → `$0.0007` |
| 6 | [**Naver Blog & Cafe Pro Scraper**](https://apify.com/studio001/naver-blog-cafe-pro-scraper?fpr=fp2m8h) | **Live** | 한국 소셜 | `256 MB` | `$0.002` → `$0.0014` |
| 7 | [**OliveYoung Global & KR Beauty API**](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | **Live** | K-뷰티 | `256 MB` | `$0.00099` → `$0.00079` |
| 8 | [**Coupang Search & Product Detail Pro API**](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | **Live** | 한국 이커머스 | `256 MB` | 검색 `$0.002`→`$0.0014` / 상세 `$0.007`→`$0.0055` |
| 9 | [**ATS Jobs Direct API**](https://apify.com/studio001/ats-jobs-direct-api?fpr=fp2m8h) | **Live** | 채용 / 리드젠 | `256 MB` | `$0.002` → `$0.0012` |
| 10 | [**YouTube Channel Search Pro API**](https://apify.com/studio001/youtube-channel-search-pro-api?fpr=fp2m8h) | **Live** | 크리에이터 | `256 MB` | `$0.0025` → `$0.0015` |
| 11 | [**Similarweb Traffic & Channel Intel API**](https://apify.com/studio001/similarweb-traffic-channel-intel-api?fpr=fp2m8h) | **Live** | 마케팅 / MCP | `256 MB` | `$0.012` → `$0.009` |
| 12 | [**AI Search AEO Brand Monitor**](https://apify.com/studio001/ai-search-aeo-brand-monitor?fpr=fp2m8h) | **Live** | SEO / AEO | `256 MB` | AIO `$0.025`→`$0.018` / BYOK `$0.015` |
| 13 | [**TikTok Shop Products, Reviews & Sellers API**](https://apify.com/studio001/tiktok-shop-products-sellers-api?fpr=fp2m8h) | **Live** | 미국 이커머스 | `256 MB` | 목록 `$0.003`→`$0.0024` / 상세 `$0.006`→`$0.0045` |

**TikTok Shop과 Google Trends Actor:**
- `#14` [**TikTok Shop Best Sellers Scraper**](https://apify.com/studio001/tiktok-shop-best-sellers-scraper?fpr=fp2m8h) — 미국 카테고리 베스트셀러 랭킹 및 판매 속도 추적
- `#15` [**TikTok Shop Seller Store Scraper**](https://apify.com/studio001/tiktok-shop-seller-store-scraper?fpr=fp2m8h) — 셀러 스토어 전 상품 카탈로그·평점·재고 수집
- `#16` [**Google Trends Keyword Intel API**](https://apify.com/studio001/google-trends-keyword-intel-api?fpr=fp2m8h) — 제로 브라우저 기반 검색 추이, 급상승 키워드 및 지역 수요 데이터

---

## 빠른 시작 (Quickstart)

### 1. Claude Desktop & Cursor MCP 연결 + Published Tasks 탐색 팁
- **Claude Desktop**: [`mcp/claude_desktop_config.json`](./mcp/claude_desktop_config.json)을 복사하고 `YOUR_APIFY_API_TOKEN`만 교체하세요.
- **Cursor 네이티브 HTTP MCP**: [`mcp/cursor_mcp.json`](./mcp/cursor_mcp.json)을 `.cursor/mcp.json`으로 복사하세요.
- **Published Tasks 자동 발견 팁**: MCP 허브 URL에 **`https://mcp.apify.com?tools=actors,docs,tasks`**를 지정하면 각 Actor 스토어 페이지에 등록된 검증된 **Published Tasks**(사전 구성 예제 입력 프리셋)를 AI 에이전트가 즉시 찾아 실행할 수 있습니다.

### 2. n8n 워크플로우 & Clay GTM 연동
- **n8n 템플릿 9종** ([`n8n/README.md`](./n8n/README.md)): TikTok Shop US 베스트셀러 모니터, Google Ads 경쟁사 크리에이티브 Diff, `$0.49/1K` B2B 이메일 CRM 위생 정리, AEO+Similarweb GTM, 한국 이커머스(쿠팡·올리브영·네이버) 모니터링 등 바로 임포트 가능.
- **Clay HTTP API 템플릿** ([`clay/README.md`](./clay/README.md) & [`clay/clay_enrichment_waterfalls.md`](./clay/clay_enrichment_waterfalls.md)): `#4`, `#5`, `#9`, `#11`, `#13` 복사-붙여넣기용 JSON 바디 및 컬럼 매핑 제공.
- **기술 튜토리얼** ([`docs/tutorials/`](./docs/tutorials/tiktok-shop-us-data-without-browser.md)): TikTok Shop US 제로 브라우저 스크래핑, Google Ads Direct-RPC 분석, `$1/1K` 미만 B2B 이메일 검증 가이드.

### 3. Python CLI 실행
```bash
cd python
pip install -r requirements.txt
export APIFY_TOKEN="your_apify_token"
python run_sync_demo.py --actor email --email "security@stripe.com"
```

---

## 맞춤형 B2B 파이프라인 & 엔터프라이즈 구축 문의

전용 제로 브라우저 스크래퍼, 프라이빗 Port-25 / 프록시 파이프라인, 대규모 Clay·n8n 엔터프라이즈 자동화 구축이 필요하신가요?

- **문의 이메일:** [`studio001.kr@gmail.com`](mailto:studio001.kr@gmail.com)
- **Apify 스토어:** [`https://apify.com/studio001`](https://apify.com/studio001?fpr=fp2m8h)
- **라이선스:** [MIT License](./LICENSE)
