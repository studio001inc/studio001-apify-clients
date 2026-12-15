# 매일 아침 쿠팡 검색 결과를 어제와 대조하는 일, Slack 알림으로 줄이기

주요 검색어 다섯 개에서 경쟁 상품을 스무 개씩만 지켜봐도 아침마다 백 줄을 어제 것과 눈으로 대조해야 합니다. 그런데 “선크림” 상위 20개를 하루 간격으로 두 번 받아 비교해 보니 가격이 바뀐 상품은 3개였고 나머지는 리뷰 수나 순위가 움직였거나 새로 20위 안에 든 상품이었습니다. 이 글은 Apify의 쿠팡 검색 Actor가 어제 결과와 오늘 결과를 짝지어 바뀐 필드를 표시하게 한 뒤 가격, 품절, 큰 순위 변화만 Slack으로 받는 방법을 다룹니다. 코드와 출력 예시는 2026년 12월 15일에 돌린 실행에서 가져왔습니다.

## 준비할 것

Apify 계정과 API 토큰이 있어야 합니다. 무료 플랜에도 매달 Apify 스토어에서 쓸 수 있는 5달러 크레딧이 들어 있어서 이 글의 예제는 무료 플랜으로 돌아갑니다. 스크립트는 파이썬 3와 `requests` 패키지만 씁니다. 알림은 Slack Incoming Webhook 주소로 보내는데 주소를 넣지 않으면 터미널에 찍기만 합니다.

## 첫 실행으로 기준 결과 만들기

여기서 쓰는 Actor는 Studio 001의 [Coupang Search & Price Change API](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h)입니다. 쿠팡 검색 결과에서 광고를 뺀 상품마다 순위, 판매가, 정가, 할인율, 평점, 리뷰 수, 로켓배송과 품절 여부를 받아 옵니다. 아래 입력으로는 검색어 두 개에서 상위 20개씩, 모두 40개를 받습니다.

```json
{
  "queries": ["선크림", "무기자차 선크림"],
  "maxProductsPerQuery": 20,
  "maxPagesPerQuery": 1,
  "excludeAds": true,
  "maxTotalChargeUsd": 0.1
}
```

`excludeAds`를 켜면 광고 상품을 빼고 `organicRank`를 1부터 다시 매깁니다. `maxProductsPerQuery`는 1에서 100까지, `maxPagesPerQuery`는 1에서 5까지 정할 수 있는데 한 페이지에 나오는 광고 아닌 상품이 많아야 50개 안팎이라 100개를 받으려면 페이지 수를 2 이상으로 올려야 합니다. `maxTotalChargeUsd`는 이 실행이 쓸 금액의 상한입니다. Actor는 그 금액을 넘기기 전에 저장과 과금을 멈춥니다.

API로는 이렇게 실행합니다. `waitForFinish=60`을 붙이면 실행이 끝날 때까지 최대 60초를 기다렸다가 응답합니다.

```bash
curl -X POST "https://api.apify.com/v2/acts/studio001~coupang-search-scraper/runs?waitForFinish=60" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"queries":["선크림","무기자차 선크림"],"maxProductsPerQuery":20,"maxPagesPerQuery":1,"excludeAds":true,"maxTotalChargeUsd":0.1}'
```

응답의 `data.defaultDatasetId`가 이번 결과를 담은 데이터셋 ID이고 다음 실행에는 이 값을 넘깁니다. 2026년 12월 15일 오전 11시 38분에 위 입력으로 돌려 결과 40개를 받았습니다. 그 가운데 “선크림” 3위 상품은 다음과 같습니다. 필드는 일부만 옮겼습니다.

```json
{
  "query": "선크림",
  "organicRank": 3,
  "productId": "7183753856",
  "itemId": "18122780459",
  "vendorItemId": "75313136789",
  "productName": "닥터지 브라이트닝 업 선 플러스 선크림 SPF50+ PA+++, 35ml, 2개",
  "salePrice": 20810,
  "originalPrice": 52000,
  "discountRate": 59,
  "rating": 5,
  "reviewCount": 35006,
  "isRocket": true,
  "isSoldOut": false,
  "scrapedAt": "2026-12-15T02:38:10Z",
  "status": "ok"
}
```

## 다음 실행에 이전 데이터셋 넘기기

두 번째 실행부터는 `previousDatasetId`에 이전 실행의 데이터셋 ID를 넣습니다. 그러면 Actor가 지금 받은 행을 이전 행과 짝지어 봅니다. 짝은 검색어, `productId`, `itemId`, `vendorItemId`, 광고 여부를 기준으로 맞추고 판매가, 정가, 할인율, 순위, 평점, 리뷰 수, 품절 여부, 로켓배송 여부 필드를 비교합니다. 아래는 첫 실행 5분 뒤에 같은 입력으로 다시 돌린 실행입니다. 여기서는 `onlyChanges`도 켰습니다.

```json
{
  "queries": ["선크림", "무기자차 선크림"],
  "maxProductsPerQuery": 20,
  "maxPagesPerQuery": 1,
  "excludeAds": true,
  "maxTotalChargeUsd": 0.1,
  "previousDatasetId": "FIRST_RUN_DATASET_ID",
  "onlyChanges": true
}
```

위의 3위 상품은 이 실행에서 5위로 내려가 이렇게 나왔습니다.

```json
{
  "query": "선크림",
  "organicRank": 5,
  "productName": "닥터지 브라이트닝 업 선 플러스 선크림 SPF50+ PA+++, 35ml, 2개",
  "salePrice": 20810,
  "reviewCount": 35006,
  "changeType": "changed",
  "changedFields": ["organicRank"],
  "previousValues": {"organicRank": 3},
  "priceChange": 0,
  "priceChangePct": 0,
  "rankChange": -2,
  "reviewCountChange": 0,
  "previousScrapedAt": "2026-12-15T02:38:10Z",
  "scrapedAt": "2026-12-15T02:43:17Z"
}
```

행마다 붙는 필드의 뜻은 다음과 같습니다.

| 필드 | 뜻 |
|---|---|
| `changeType` | `new`(이전 결과에 없던 상품), `changed`(비교 필드 중 하나라도 바뀜), `unchanged` |
| `changedFields` | 바뀐 필드 이름 목록 |
| `previousValues` | 바뀐 필드의 이전 값 |
| `priceChange`, `priceChangePct` | 판매가 차이(원)와 비율. 양수면 비싸졌다는 뜻 |
| `rankChange` | 이전 순위에서 지금 순위를 뺀 값. 양수면 순위가 올랐다는 뜻 |
| `reviewCountChange` | 리뷰 수 차이 |
| `previousScrapedAt` | 짝지은 이전 행을 받은 시각 |

이전 결과에 없던 상품은 `changeType`이 `new`이고 `changedFields`는 빈 배열입니다. 이번 검색에서 빠진 상품은 따로 표시되지 않습니다. 사라진 상품까지 보려면 두 데이터셋의 상품 ID 목록을 직접 대조해야 합니다.

실행이 끝나면 키-값 저장소의 `OUTPUT_METRICS` 레코드에 새로 들어온 상품과 바뀐 상품의 개수가 남습니다. 5분 간격 실행의 숫자는 이랬습니다.

```json
{
  "previousDatasetId": "v61MdFKWDCd3elCzi",
  "onlyChanges": true,
  "newCount": 8,
  "changedCount": 16,
  "unchangedCount": 16,
  "productsBilled": 24
}
```

40개 중 새 상품이 8개, 바뀐 상품이 16개, 그대로인 상품이 16개였습니다. `onlyChanges`를 켜서 그대로인 16개는 저장하지도 과금하지도 않았습니다. 바뀐 16개는 모두 순위만 움직인 경우였습니다.

## onlyChanges는 언제 켜나

간격을 바꿔 가며 같은 비교를 해 봤습니다. 위쪽 두 줄은 오늘 같은 입력으로 돌린 실행입니다. 아래쪽 두 줄에서는 매일 새벽에 돌리는 점검 실행의 결과를 같은 규칙으로 비교했습니다. 점검 실행에서는 같은 Actor를 “선크림” 하나와 상위 20개 조건으로 돌립니다.

| 비교한 두 시점(한국 시간) | 비교한 상품 | 새 상품 | 바뀐 상품 | 그대로 | 필드별로 바뀐 상품 수 |
|---|---:|---:|---:|---:|---|
| 12월 15일 11:38과 11:43 | 40 | 8 | 16 | 16 | 순위 16 |
| 12월 15일 11:38과 12:00 | 40 | 13 | 19 | 8 | 순위 19, 리뷰 수 3 |
| 12월 13일 04:31과 14일 04:24 | 20 | 4 | 16 | 0 | 리뷰 수 14, 순위 13, 가격 3, 할인율 2 |
| 12월 14일 04:24와 15일 04:22 | 20 | 6 | 14 | 0 | 리뷰 수 14, 순위 8, 가격 3, 할인율 1, 평점 1 |

하루가 지나면 그대로인 상품이 남지 않았습니다. 짝이 맞은 상품의 리뷰는 하루 사이 적게는 1개, 많게는 51개 늘었고 순위도 자주 움직였습니다. 가격 변화는 두 번 다 3건이었고 그중에는 21,900원에서 21,910원으로 10원 오른 상품도 있었습니다.

전날과 비교하는 매일 실행에서는 `onlyChanges`를 켜지 않습니다. `onlyChanges`를 켠 결과에는 그대로인 상품이 빠져 있습니다. 그 결과를 다음 날 기준으로 쓰면 빠진 상품이 모두 `new`로 잡힙니다. Actor README에도 변화만 담긴 결과를 기준으로 다시 쓰지 말고 `onlyChanges`를 끈 전체 결과를 기준으로 따로 두라고 적혀 있습니다. 그래서 매일 실행은 `previousDatasetId`만 넣고 전체 결과를 받습니다. 그날 결과는 통째로 다음 날의 기준이 됩니다. 행마다 `changeType`과 `changedFields`가 붙어 있으니 알릴 변화는 받는 쪽에서 고르면 됩니다. 이렇게 하면 매일 전체 행만큼 비용이 듭니다. 변화만 받을 때와는 그대로인 상품 수만큼 차이가 나는데 하루 간격 비교에서는 그 수가 0이었습니다.

위의 5분 간격 실행 때는 오전 11시 38분 전체 결과를 기준으로 두고 다시 돌려 40개 중 24개만 저장하고 과금했습니다. `onlyChanges`는 기준을 고정해 두고 짧은 간격으로 다시 확인할 때 씁니다. 이렇게 받은 결과는 기준으로 쓰지 않습니다. 다음 확인에도 아침에 받은 전체 결과를 그대로 넘깁니다.

기준 데이터셋은 1만 행까지만 읽습니다. 그보다 크면 Actor는 수집을 시작하기 전에 멈추고 이때는 실행 시작료만 붙습니다. 잘라서 비교하지는 않습니다. 검색어 5개에 100개씩이면 한 번에 500행이라 넉넉합니다. 검색어를 많이 늘릴 때는 한 실행의 결과가 1만 행을 넘지 않게 나눠 돌립니다.

## 매일 돌리는 파이썬 스크립트

아래 스크립트는 기준 데이터셋 ID를 `coupang_baseline.json`에 적어 두고 매번 그 ID를 `previousDatasetId`로 넘깁니다. `onlyChanges`는 넣지 않습니다. 실행이 끝나면 가격이 바뀐 상품, 품절 상태가 바뀐 상품, 순위가 `RANK_ALERT` 이상 움직인 상품만 골라 Slack으로 보냅니다. 실패한 검색이 하나도 없을 때만 오늘 결과를 새 기준으로 저장합니다. 첫날에는 기준 파일이 없어서 비교 없이 전체 결과를 받아 기준만 저장합니다.

```python
import json
import os
import sys

import requests

API = "https://api.apify.com/v2"
ACTOR = "studio001~coupang-search-scraper"
HEADERS = {"Authorization": f"Bearer {os.environ['APIFY_TOKEN']}"}
SLACK_WEBHOOK_URL = os.environ.get("SLACK_WEBHOOK_URL")
STATE_FILE = "coupang_baseline.json"
RANK_ALERT = 6  # 이만큼 이상 움직인 순위만 알린다

run_input = {
    "queries": ["선크림", "무기자차 선크림"],
    "maxProductsPerQuery": 20,
    "maxPagesPerQuery": 1,
    "excludeAds": True,
    "maxTotalChargeUsd": 0.1,
}
if os.path.exists(STATE_FILE):
    with open(STATE_FILE, encoding="utf-8") as f:
        run_input["previousDatasetId"] = json.load(f)["datasetId"]

# 1. 실행을 시작하고 끝날 때까지 기다린다
run = requests.post(f"{API}/acts/{ACTOR}/runs", json=run_input, headers=HEADERS, timeout=30).json()["data"]
while run["status"] in ("READY", "RUNNING"):
    run = requests.get(f"{API}/actor-runs/{run['id']}", params={"waitForFinish": 60},
                       headers=HEADERS, timeout=90).json()["data"]
if run["status"] != "SUCCEEDED":
    sys.exit(f"실행 {run['id']} 상태: {run['status']}")

# 2. 결과를 읽고 실패한 검색이 있었는지 확인한다
rows = requests.get(f"{API}/datasets/{run['defaultDatasetId']}/items", params={"clean": "true"},
                    headers=HEADERS, timeout=60).json()
ok_rows = [r for r in rows if r.get("status") == "ok"]
failed = [r for r in rows if r.get("status") != "ok"]


def won(value):
    return f"{value:,}원" if isinstance(value, (int, float)) else "가격 없음"


# 3. 가격 변화, 품절 변화, 큰 순위 변화만 알림으로 고른다
lines = []
for r in ok_rows:
    fields = r.get("changedFields") or []
    before = r.get("previousValues") or {}
    name = f"[{r['query']}] {r['productName'][:28]}"
    if "salePrice" in fields:
        lines.append(f"{name}: 가격 {won(before.get('salePrice'))}에서 {won(r['salePrice'])}으로")
    if "isSoldOut" in fields:
        lines.append(f"{name}: {'품절됨' if r['isSoldOut'] else '품절 풀림'}")
    if abs(r.get("rankChange") or 0) >= RANK_ALERT:
        lines.append(f"{name}: 순위 {before.get('organicRank')}위에서 {r['organicRank']}위로")

if lines and SLACK_WEBHOOK_URL:
    requests.post(SLACK_WEBHOOK_URL, json={"text": "\n".join(lines)}, timeout=30)
print("\n".join(lines) or "알릴 변화 없음")

# 4. 실패한 검색이 없을 때만 오늘 결과를 내일의 기준으로 저장한다
if ok_rows and not failed:
    with open(STATE_FILE, "w", encoding="utf-8") as f:
        json.dump({"datasetId": run["defaultDatasetId"]}, f)
else:
    print(f"실패한 검색 {len(failed)}건이 있어 기준을 바꾸지 않았다")
```

순위 기준 6은 오늘 잰 숫자에서 나왔습니다. 첫 실행 5분 뒤에는 순위가 많게는 5계단, 22분 뒤에는 6계단 움직였습니다. 22분 간격으로 이 스크립트를 시험했을 때도 알림이 한 줄 나왔습니다.

```text
[선크림] 메디힐 마데카소사이드 수분 선세럼 흔적 리페어, 5: 순위 11위에서 5위로
```

몇십 분 사이에도 순위가 이만큼 움직이니 며칠 돌려 쌓인 `rankChange`를 보고 기준을 다시 정하세요. 5분과 22분 간격 비교에서 가격이나 품절 상태가 바뀐 상품은 하나도 없었습니다.

시험 삼아 돌린 다른 한 번에서는 “무기자차 선크림” 검색이 75초 안에 응답을 받지 못해 실패했습니다. 그 실행의 데이터셋에는 `status`가 `ok`가 아닌 진단 행 하나가 상품 요금 없이 들어왔습니다. 스크립트는 “실패한 검색 1건이 있어 기준을 바꾸지 않았다”를 찍고 전날 기준을 그대로 두었습니다. 이때도 실행 상태는 `SUCCEEDED`였습니다. 실행 상태만 보고 기준을 바꾸면 반쯤 빈 결과가 다음 날 기준이 됩니다.

매일 오전 9시에 돌리려면 cron에 다음 줄을 넣습니다. `.env` 파일에는 `export APIFY_TOKEN=...`과 `export SLACK_WEBHOOK_URL=...` 두 줄을 적고 저장소나 코드에는 토큰을 넣지 않습니다.

```bash
0 9 * * * cd ~/coupang-watch && . ./.env && python3 coupang_daily.py >> daily.log 2>&1
```

Apify 콘솔의 스케줄 기능은 미리 적어 둔 입력 JSON으로 Actor를 실행하기 때문에 날마다 바뀌는 `previousDatasetId`를 스스로 채우지 못합니다. 그래서 cron처럼 바깥에서 실행을 부르는 쪽이 필요합니다.

## 비용

2026년 12월 15일에 Apify API(`/v2/acts`)로 확인한 이 Actor의 가격입니다.

| 이벤트 | Free | Bronze | Silver | Gold 이상 |
|---|---:|---:|---:|---:|
| 실행 시작 1회 | $0.00005 | $0.00005 | $0.00005 | $0.00005 |
| 상품 1,000개 | $0.99 | $0.95 | $0.85 | $0.79 |

검색이 막히거나 실패하거나 결과가 비면 상품 요금은 붙지 않고 실행 시작료만 붙습니다.

키워드 5개에서 상품 100개씩을 30일 동안 매일 받으면 15,000행입니다. Free 등급이면 14.85달러, Gold 등급이면 11.85달러이고 여기에 실행 시작료 30회분 0.0015달러가 더해집니다. 전날과 비교하려면 매일 전체 결과를 받아 다음 날 기준으로 남겨야 합니다. 그래서 이 금액은 `onlyChanges`로 줄일 수 없습니다. 상위 20개씩만 보면 3,000행에 Free 등급 2.97달러로 무료 플랜의 월 5달러 크레딧 안에 들어갑니다. 상품 100개씩 받을 때는 `maxPagesPerQuery`를 2 이상으로 올립니다. 하루치 500행이 Free 등급 기준 0.495달러이니 `maxTotalChargeUsd`는 0.6 정도로 둡니다.

같은 날 같은 API로 Actor 세 개의 가격도 확인했습니다. Apify 스토어에서 “coupang”으로 검색해 나온 Actor 가운데 최근 30일 사용자가 가장 많은 검색 결과 Actor 세 개입니다. 이벤트 이름과 과금 단위가 Actor마다 달라 가격만 옮겼고 기능은 비교하지 않았습니다. 실행 시작 요금은 메모리 1GB마다 한 번씩, 최소 한 번 붙습니다.

| Actor | 상품 1,000개 Free | 상품 1,000개 Gold | 실행 시작 | 그 밖의 이벤트 |
|---|---:|---:|---:|---|
| studio001/coupang-search-scraper | $0.99 | $0.79 | $0.00005 | 없음 |
| zen-studio/coupang-search-scraper | $4.99 | $3.99 | $0.005 | 결과 행마다 $0.00001, 상세 정보 이벤트 상품당 $0.00299 |
| piotrv1001/coupang-listings-scraper | $2.50 | $1.90 | $0.00005 | 없음 |
| abotapi/coupang-scraper | $1.90 | $1.50 | $0.003 | 상세 보강 이벤트 상품당 $0.0006(Free), $0.0003(Gold) |

이 표의 검색 결과 가격에서는 Studio 001이 가장 낮지만 상품 상세 수집은 다른 Actor가 더 싼 경우가 있습니다. 상세 수집까지 넣은 비교는 [쿠팡 스크레이퍼 가격 비교](https://studio001.co.kr/apis/coupang-scraper-api-pricing.html)에 정리했습니다. 이전 결과와 비교하는 입력도 다른 쿠팡 Actor에 있습니다. 오늘 입력 스키마 기준으로 abotapi/coupang-scraper에는 `incrementalMode`와 `ignoreFieldsForChanges`, parsebird/coupang-scraper에는 `incrementalMode`, omkar-cloud/coupang-scraper에는 `onlyNewOrChanged`가 있습니다.

## 시작하기

[Coupang Search & Price Change API](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h)에서 검색어 하나와 `maxTotalChargeUsd` 0.1로 먼저 돌려 보면 결과 필드를 바로 확인할 수 있습니다. 위 스크립트는 오늘 한 번 돌리면 기준을 저장하고 내일부터 어제와 달라진 가격, 품절, 순위를 Slack으로 보냅니다. 입력 필드 설명은 [쿠팡 스크레이퍼 API 페이지](https://studio001.co.kr/apis/coupang-scraper-api.html)에 있습니다. 이 글의 원문은 [GitHub](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/coupang-price-rank-change-alerts-ko.md)에 있습니다.
