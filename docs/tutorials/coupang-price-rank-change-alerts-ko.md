# 매일 아침 쿠팡 검색 결과를 어제와 대조하는 일, Slack 알림으로 줄이기

주요 검색어 다섯 개에서 경쟁 상품을 스무 개씩만 지켜봐도 아침마다 백 줄을 어제 것과 눈으로 대조해야 합니다. 그런데 “선크림” 상위 20개를 하루 간격으로 두 번 받아 비교해 보니 가격이 바뀐 상품은 3개였고 나머지는 리뷰 수나 순위가 움직였거나 새로 20위 안에 든 상품이었습니다. 이 글은 Apify의 쿠팡 검색 Actor가 어제 결과와 오늘 결과를 짝지어 바뀐 필드를 표시하게 한 뒤 가격, 품절, 큰 순위 변화만 Slack으로 받는 방법을 다룹니다. 첫 실행의 예시는 2026년 12월 15일, 그다음 실행과 스크립트의 출력은 12월 25일에 돌린 실행에서 가져왔습니다.

> 2026년 12월 25일에 고쳤습니다. 처음 올린 글에서는 매일 실행에 `onlyChanges`를 켜지 말라고 했는데 이제는 틀린 안내입니다. 12월 23일부터는 변화만 받은 결과도 다음 날의 기준으로 쓸 수 있습니다. 둘째 날부터 `onlyChanges`를 켜면 알림 조건에 맞는 상품 값만 냅니다. 예전 스크립트가 만든 `coupang_baseline.json`은 새 스크립트가 그대로 이어 씁니다.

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

두 번째 실행부터는 `previousDatasetId`에 이전 실행의 데이터셋 ID를 넣고 `onlyChanges`를 켭니다. 그러면 Actor가 지금 받은 행을 이전 행과 짝지어 보고 알림 조건에 맞는 상품만 돌려줍니다. 짝은 검색어, `productId`, `itemId`, `vendorItemId`, 광고 여부를 기준으로 맞춥니다. 비교하는 필드는 판매가, 정가, 할인율, 순위, 평점, 리뷰 수, 품절 여부, 재고 부족 표시, 로켓배송 여부입니다. 아래는 12월 24일 오전 4시 24분에 받은 “선크림” 상위 20개를 기준으로 12월 25일 0시 30분에 돌린 입력입니다.

```json
{
  "queries": ["선크림"],
  "maxProductsPerQuery": 20,
  "maxPagesPerQuery": 1,
  "excludeAds": true,
  "maxTotalChargeUsd": 0.1,
  "previousDatasetId": "YESTERDAY_DATASET_ID",
  "onlyChanges": true,
  "alertOn": "price_stock_rank"
}
```

`alertOn`은 어떤 변화를 돌려받을지 정합니다. 넣지 않으면 기본값 `price_stock`이 적용돼 가격과 재고가 바뀐 상품, 새로 들어온 상품만 옵니다. 순위만 움직인 상품은 오지 않습니다. 순위도 보려면 위처럼 `price_stock_rank`를 넣습니다. 이때도 3계단 이상 움직여야 알림으로 칩니다.

20개 중 12개가 돌아왔습니다. 그중 가격이 오른 1위 상품은 이렇게 나왔습니다. 필드는 일부만 옮겼습니다.

```json
{
  "query": "선크림",
  "organicRank": 1,
  "productName": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개",
  "salePrice": 20830,
  "reviewCount": 59732,
  "changeType": "changed",
  "alert": true,
  "changeReasons": ["price_increase", "new_reviews"],
  "changedFields": ["salePrice", "discountRate", "reviewCount"],
  "previousValues": {"salePrice": 19990, "discountRate": 58, "reviewCount": 59721},
  "priceChange": 840,
  "priceChangePct": 4.2,
  "rankChange": 0,
  "reviewCountChange": 11,
  "previousScrapedAt": "2026-12-23T19:24:14Z",
  "scrapedAt": "2026-12-24T15:30:02Z"
}
```

행마다 붙는 필드의 뜻은 다음과 같습니다.

| 필드 | 뜻 |
|---|---|
| `changeType` | `new`(이전 결과에 없던 상품), `changed`(비교 필드 중 하나라도 바뀜), `unchanged`, `removed`(결과에서 빠진 상품) |
| `alert` | `alertOn` 조건에 맞는지 여부 |
| `changeReasons` | 바뀐 이유. `price_drop`, `price_increase`, `sold_out`, `back_in_stock`, `rank_up`, `rank_down` 등 |
| `changedFields` | 바뀐 필드 이름 목록 |
| `previousValues` | 바뀐 필드의 이전 값 |
| `priceChange`, `priceChangePct` | 판매가 차이(원)와 비율. 양수면 비싸졌다는 뜻 |
| `rankChange` | 이전 순위에서 지금 순위를 뺀 값. 양수면 순위가 올랐다는 뜻 |
| `reviewCountChange` | 리뷰 수 차이 |
| `previousScrapedAt` | 짝지은 이전 행을 받은 시각 |

이전 결과에 없던 상품은 `changeType`이 `new`이고 `changedFields`는 빈 배열입니다. 검색 결과에서 빠진 상품은 `status`가 `removed`인 행으로 오고 상품 요금이 없습니다. 이 행에는 상품 이름 대신 상품 ID와 `productUrl`, 마지막 순위가 들어 있습니다. 쿠팡은 몇 분 사이에도 상위권 상품 몇 개를 바꿔 보여 줍니다. 그래서 `onlyChanges`를 켠 실행은 두 번 연속 빠진 상품만 빠졌다고 알립니다. 한 번 빠졌다가 돌아온 상품은 이전 값과 비교만 합니다. 빠졌다고 알린 상품이 나중에 다시 들어오면 `new`로 과금합니다.

실행이 끝나면 키-값 저장소의 `OUTPUT_METRICS` 레코드에 개수가 남습니다. 위 실행의 숫자는 이랬습니다.

```json
{
  "onlyChanges": true,
  "newCount": 8,
  "changedCount": 12,
  "unchangedCount": 0,
  "unchangedSkippedZeroCharge": 8,
  "removedCount": 0,
  "productsBilled": 12
}
```

하루 가까이 지나니 그대로인 상품은 하나도 없었습니다. 하지만 바뀐 12개 가운데 8개는 리뷰 수가 늘거나 순위가 한 계단 움직인 정도였고 이 8개는 과금되지 않았습니다. 과금된 12개는 새로 들어온 상품 8개, 가격이 바뀐 상품 3개, 순위가 4계단 오른 상품 1개입니다.

## 변화만 받은 결과를 다음 날 기준으로 쓰기

12월 22일까지는 `onlyChanges`로 받은 결과를 기준으로 쓸 수 없었습니다. 결과에 없는 상품이 다음 실행에서 모두 `new`로 잡혀 다시 과금됐기 때문입니다. 지금은 변화만 받은 데이터셋의 첫 행에 `status`가 `baseline_kept`인 행이 들어갑니다. 이 행의 `chainState` 필드에는 그날 비교한 상품 전부의 값이 압축돼 있습니다. 상품 요금은 붙지 않습니다. 다음 실행은 이 행을 읽어 비교합니다. 그러니 실행이 끝날 때마다 `defaultDatasetId`를 다음 실행의 `previousDatasetId`로 넘기기만 하면 됩니다. 결과를 걸러 다른 데이터셋에 옮겨 쓴다면 이 행도 함께 옮겨야 합니다.

앞의 실행에 이어 몇 분 안에 같은 입력으로 두 번 더 돌려 봤습니다. 매번 바로 앞 실행의 데이터셋을 넘겼습니다.

| 실행 | 넘긴 기준 | 비교한 상품 | 과금된 상품 | 과금 없이 넘어간 상품 | 빠졌다고 알린 상품 |
|---|---|---:|---:|---:|---:|
| 첫 번째 | 전날 새벽의 전체 결과 | 20 | 12 | 8 | 0 |
| 두 번째 | 첫 번째 실행의 결과 | 20 | 2 | 18 | 7 |
| 세 번째 | 두 번째 실행의 결과 | 20 | 1 | 19 | 2 |

세 번째 실행이 넘겨받은 결과에는 과금된 상품 행이 두 개뿐이었습니다. 그래도 나머지를 새 상품으로 세지 않았습니다. 세 번째에 과금된 1개는 앞의 어느 결과에도 없던 상품입니다.

하루에 몇 개가 과금되는지는 `alertOn`에 따라 크게 달라집니다. 12월 13일부터 20일까지 매일 새벽 4시대에 받아 둔 “선크림” 상위 20개 결과 여덟 번 치를 지금의 비교 코드에 차례로 넣어 봤습니다. 전체를 받는 첫날을 빼고 7일 동안의 숫자입니다.

| `alertOn` | 돌려받고 과금되는 상품 | 하루 과금 상품 | 7일 합계(전체 140개) |
|---|---|---:|---:|
| `price_drop,price_increase,out_of_stock,back_in_stock` | 판매가나 품절 상태가 바뀐 상품 | 3개에서 7개 | 34개 |
| `price_stock`(기본값) | 가격, 할인율, 재고가 바뀐 상품과 새 상품 | 7개에서 12개 | 64개 |
| `price_stock_rank` | 위 조건에 3계단 이상 움직인 순위를 더한 것 | 8개에서 16개 | 80개 |
| `any` | 비교 필드가 하나라도 바뀐 상품과 새 상품 | 20개 | 140개 |

첫 줄처럼 이유를 쉼표로 이어 적으면 그 변화만 받습니다. 목록에 `new_product`가 없으니 새로 들어온 상품도 과금하지 않습니다. `any`는 전체를 받을 때와 값이 같습니다. 하루가 지나면 리뷰 수나 순위가 그대로인 상품이 거의 없기 때문입니다. 이 표는 검색어 하나를 한 주 동안 본 숫자라 다른 검색어에서는 다르게 나옵니다. 며칠 돌려 보고 `OUTPUT_METRICS`의 `productsBilled`로 어림하세요.

기준 데이터셋은 1만 행까지만 읽습니다. 그보다 크면 Actor는 수집을 시작하기 전에 멈추고 이때는 실행 시작료만 붙습니다. 잘라서 비교하지는 않습니다. 검색어 5개에 100개씩이면 한 번에 500행이라 넉넉합니다. 검색어를 많이 늘릴 때는 한 실행의 결과가 1만 행을 넘지 않게 나눠 돌립니다.

## 매일 돌리는 파이썬 스크립트

아래 스크립트는 기준 데이터셋 ID를 `coupang_baseline.json`에 적어 두고 매번 그 ID를 `previousDatasetId`로 넘깁니다. 첫날에는 기준 파일이 없어서 비교 없이 전체 결과를 받고 그 결과를 기준으로 저장합니다. 둘째 날부터는 `onlyChanges`와 `alertOn`을 넣어 알림 조건에 맞는 상품만 받습니다. 결과에 `baseline_kept` 행이 있으면 이번 데이터셋을 새 기준으로 저장합니다. 그다음 가격이 바뀐 상품, 품절 상태가 바뀐 상품, 순위가 `RANK_ALERT` 이상 움직인 상품만 골라 Slack으로 보냅니다.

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
first_run = not os.path.exists(STATE_FILE)
if not first_run:
    with open(STATE_FILE, encoding="utf-8") as f:
        run_input["previousDatasetId"] = json.load(f)["datasetId"]
    run_input["onlyChanges"] = True  # 알림 조건에 맞는 상품만 받고 그만큼만 낸다
    run_input["alertOn"] = "price_stock_rank"  # 순위 알림이 필요 없으면 "price_stock"

# 1. 실행을 시작하고 끝날 때까지 기다린다
run = requests.post(f"{API}/acts/{ACTOR}/runs", json=run_input, headers=HEADERS, timeout=30).json()["data"]
while run["status"] not in ("SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"):
    run = requests.get(f"{API}/actor-runs/{run['id']}", params={"waitForFinish": 60},
                       headers=HEADERS, timeout=90).json()["data"]

# 2. 결과를 읽어 상품, 빠진 상품, 실패한 검색으로 나눈다
rows = requests.get(f"{API}/datasets/{run['defaultDatasetId']}/items", params={"clean": "true"},
                    headers=HEADERS, timeout=60).json()
ok_rows = [r for r in rows if r.get("status") == "ok"]
removed = [r for r in rows if r.get("status") == "removed"]
failed = [r for r in rows if r.get("status") not in ("ok", "removed", "no_changes", "baseline_kept")]

# 3. 비교 기준이 담긴 결과면 다음 실행의 기준으로 저장한다
has_baseline = any(r.get("status") == "baseline_kept" for r in rows)
if has_baseline or (first_run and ok_rows):
    with open(STATE_FILE, "w", encoding="utf-8") as f:
        json.dump({"datasetId": run["defaultDatasetId"]}, f)
else:
    print("이번 결과에는 비교 기준이 없어 저장된 기준을 바꾸지 않았다")
for r in failed:
    print(f"실패한 검색: {r.get('query')} ({r.get('error')})")
print(f"과금된 상품 {len(ok_rows)}개, 빠진 상품 {len(removed)}개")


def won(value):
    return f"{value:,}원" if isinstance(value, (int, float)) else "가격 없음"


# 4. 가격 변화, 품절 변화, 큰 순위 변화만 골라 Slack으로 보낸다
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
print("\n".join(lines) or "알릴 변화 없음")
if lines and SLACK_WEBHOOK_URL:
    requests.post(SLACK_WEBHOOK_URL, json={"text": "\n".join(lines)}, timeout=30).raise_for_status()

if run["status"] != "SUCCEEDED":
    sys.exit(f"실행 {run['id']} 상태: {run['status']}")
```

검색어 두 개로 이 스크립트를 몇 분 안에 세 번 이어 돌렸을 때 과금된 상품은 40개, 1개, 0개였습니다. 검색어를 “선크림” 하나로 줄이고 전날 새벽 결과를 기준으로 돌렸을 때는 과금된 12개 가운데 3개가 알림으로 나갔습니다. Slack 주소 자리에 시험용 서버를 넣고 받은 문장입니다.

```text
[선크림] 닥터지 그린 마일드 업 선 플러스 SPF50+ PA: 가격 19,990원에서 20,830원으로
[선크림] 라운드랩 자작나무 수분 선크림 SPF50+ PA++: 가격 16,690원에서 16,670원으로
[선크림] 자작나무 수분선크림 50+50+(톤업선세럼30), : 가격 26,360원에서 26,320원으로
```

나머지 9개는 새로 들어온 상품과 순위가 4계단 오른 상품이라 이 스크립트가 알리지 않았습니다. 받아 놓고 쓰지 않을 변화라면 `alertOn`을 좁혀 과금되지 않게 하세요.

순위 기준 6은 12월 15일에 잰 숫자에서 나왔습니다. 그날 같은 입력을 다시 돌렸더니 5분 뒤에는 순위가 많게는 5계단, 22분 뒤에는 6계단 움직였습니다. 가격이나 품절 상태가 바뀐 상품은 하나도 없었습니다. 몇십 분 사이에도 순위가 이만큼 움직이니 며칠 돌려 쌓인 `rankChange`를 보고 기준을 다시 정하세요.

검색어 하나가 실패해도 기준은 이어집니다. 12월 15일 시험에서는 “무기자차 선크림” 검색이 75초 안에 응답을 받지 못했습니다. 그때도 실행 상태는 `SUCCEEDED`였고 데이터셋에는 `status`가 `ok`가 아닌 진단 행 하나가 상품 요금 없이 들어왔습니다. 지금은 `baseline_kept` 행이 실패한 검색어의 이전 값까지 들고 있어서 다음 날 이어서 비교합니다. 스크립트는 실패한 검색어를 출력하고 기준은 새로 저장합니다. 이전 데이터셋을 읽지 못했거나 입력이 잘못된 실행에는 `baseline_kept` 행이 없습니다. 이때는 저장해 둔 기준을 바꾸지 않습니다. 기준 데이터셋이 지워져 계속 읽지 못하면 `coupang_baseline.json`을 지우고 첫날부터 다시 시작합니다.

매일 오전 9시에 돌리려면 cron에 다음 줄을 넣습니다. `.env` 파일에는 `export APIFY_TOKEN=...`과 `export SLACK_WEBHOOK_URL=...` 두 줄을 적고 저장소나 코드에는 토큰을 넣지 않습니다.

```bash
0 9 * * * cd ~/coupang-watch && . ./.env && python3 coupang_daily.py >> daily.log 2>&1
```

같은 기준으로 두 실행을 겹쳐 돌리면 같은 변화를 두 번 과금할 수 있으니 한 번에 하나만 돌립니다.

## 기준 파일 없이 monitorName으로 돌리기

Apify 콘솔의 스케줄 기능은 미리 적어 둔 입력 JSON으로 Actor를 실행합니다. 날마다 바뀌는 `previousDatasetId`는 스스로 채우지 못합니다. 스케줄에 걸 때는 `monitorName`을 씁니다.

```json
{
  "queries": ["선크림", "무기자차 선크림"],
  "maxProductsPerQuery": 20,
  "maxPagesPerQuery": 1,
  "excludeAds": true,
  "maxTotalChargeUsd": 0.1,
  "monitorName": "sunscreen-top-20",
  "alertOn": "price_stock_rank",
  "onlyChanges": true
}
```

첫 실행은 모든 상품을 `new`로 돌려주고 과금합니다. 그다음부터는 같은 이름으로 돌린 지난 실행과 비교합니다. 기준은 내 Apify 계정의 키-값 저장소 `coupang-search-scraper-monitors`에 남습니다. 입력이 날마다 같으니 스케줄에 그대로 걸 수 있습니다. 다만 스케줄은 결과를 데이터셋에 쌓기만 합니다. 앞에서 본 문장을 Slack으로 받으려면 결과를 읽어 보내는 코드나 자동화 도구가 따로 있어야 합니다.

위 스크립트에서 쓰려면 기준 파일을 읽고 쓰는 부분을 빼고 `run_input`에 `monitorName`, `alertOn`, `onlyChanges`를 넣습니다. “선크림” 상위 20개로 이렇게 바꿔 두 번 이어 돌렸을 때 과금된 상품은 20개와 2개였습니다.

## 비용

2026년 12월 25일에 Apify API(`/v2/acts`)로 확인한 이 Actor의 가격입니다.

| 이벤트 | Free | Bronze | Silver | Gold 이상 |
|---|---:|---:|---:|---:|
| 실행 시작 1회 | $0.00005 | $0.00005 | $0.00005 | $0.00005 |
| 상품 1,000개 | $0.99 | $0.95 | $0.85 | $0.79 |

검색이 막히거나 실패하거나 결과가 비면 상품 요금은 붙지 않고 실행 시작료만 붙습니다. `baseline_kept`, `removed`, `no_changes` 행에도 상품 요금이 없습니다.

키워드 5개에서 상품 100개씩을 30일 동안 매일 전부 받으면 15,000행입니다. Free 등급이면 14.85달러, Gold 등급이면 11.85달러이고 여기에 실행 시작료 30회분 0.0015달러가 더해집니다. 둘째 날부터 `onlyChanges`를 켜면 이 금액이 상한이 됩니다. 첫날 500행은 모두 과금되고(Free 등급 0.495달러) 그 뒤로는 알림 조건에 맞는 상품 수만큼만 붙습니다. 얼마나 줄지는 검색어와 `alertOn`에 달려 있어 미리 말씀드릴 수 없습니다. 앞의 “선크림” 표에서는 전체 140개 가운데 `price_stock`이 64개, `price_stock_rank`가 80개를 과금했고 `any`는 하나도 줄지 않았습니다.

상위 20개씩만 보면 30일에 많아야 3,000행입니다. Free 등급 2.97달러로 무료 플랜의 월 5달러 크레딧 안에 들어갑니다. 상품 100개씩 받을 때는 `maxPagesPerQuery`를 2 이상으로 올립니다. 첫날 500행이 Free 등급 기준 0.495달러이니 `maxTotalChargeUsd`는 0.6 정도로 둡니다.

같은 날 같은 API로 Actor 세 개의 가격도 확인했습니다. Apify 스토어에서 “coupang”으로 검색해 나온 Actor 가운데 최근 30일 사용자가 가장 많은 검색 결과 Actor 세 개입니다. 이벤트 이름과 과금 단위가 Actor마다 달라 가격만 옮겼고 기능은 비교하지 않았습니다. 실행 시작 요금은 메모리 1GB마다 한 번씩, 최소 한 번 붙습니다.

| Actor | 상품 1,000개 Free | 상품 1,000개 Gold | 실행 시작 | 그 밖의 이벤트 |
|---|---:|---:|---:|---|
| studio001/coupang-search-scraper | $0.99 | $0.79 | $0.00005 | 없음 |
| zen-studio/coupang-search-scraper | $4.99 | $3.99 | $0.005 | 결과 행마다 $0.00001, 상세 정보 이벤트 상품당 $0.00299 |
| piotrv1001/coupang-listings-scraper | $2.50 | $1.90 | $0.00005 | 없음 |
| abotapi/coupang-scraper | $1.90 | $1.50 | $0.003 | 상세 보강 이벤트 상품당 $0.0006(Free), $0.0003(Gold). 플랫폼 사용료 별도 |

이 표의 검색 결과 가격에서는 Studio 001이 가장 낮지만 상품 상세 수집은 다른 Actor가 더 싼 경우가 있습니다. 상세 수집까지 넣은 비교는 [쿠팡 스크레이퍼 가격 비교](https://studio001.co.kr/apis/coupang-scraper-api-pricing.html)에 정리했습니다. 이전 결과와 비교하는 입력도 다른 쿠팡 Actor에 있습니다. 12월 25일 입력 스키마 기준으로 abotapi/coupang-scraper에는 `incrementalMode`와 `ignoreFieldsForChanges`, parsebird/coupang-scraper에는 `incrementalMode`, omkar-cloud/coupang-scraper에는 `onlyNewOrChanged`가 있습니다.

## 시작하기

[Coupang Search & Price Change API](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h)에서 검색어 하나와 `maxTotalChargeUsd` 0.1로 먼저 돌려 보면 결과 필드를 바로 확인할 수 있습니다. 위 스크립트는 오늘 한 번 돌리면 기준을 저장하고 내일부터 어제와 달라진 가격, 품절, 순위를 Slack으로 보냅니다. 입력 필드 설명은 [쿠팡 스크레이퍼 API 페이지](https://studio001.co.kr/apis/coupang-scraper-api.html)에 있습니다. 이 글의 원문은 [GitHub](https://github.com/studio001inc/studio001-apify-clients/blob/main/docs/tutorials/coupang-price-rank-change-alerts-ko.md)에 있습니다.
