# 쿠팡 크롤링, 2026년 12월에 다시 정리: 바뀐 정책, 공식 API, 파이썬 코드

쿠팡 검색 결과의 순위와 가격, 상품 상세 정보를 파이썬으로 받으려다 막힌 분께 쓰는 글입니다. 먼저 밝혀 둡니다. 저는 Apify에서 쿠팡 검색 결과를 JSON으로 돌려주는 Actor를 만들어 파는 사람이고 이 글 뒷부분에 그 제품이 나옵니다. 그 전에 쿠팡이 2026년 12월 4일부터 바꾼 정책과 쿠팡이 공식으로 열어 둔 경로부터 정리합니다. 정책과 가격은 2026년 12월 18일에 확인한 내용입니다.

## 12월 4일부터 바뀐 쿠팡 AI 이용 정책

쿠팡은 11월 26일 공지에서 AI 이용 정책을 고쳐 12월 4일부터 시행한다고 알렸습니다. 회원과 비회원 모두에게 적용됩니다. 새로 들어간 조항은 이렇습니다.

> 이용자는 회사의 명시적인 사전 서면 승인을 받거나 쿠팡이 별도로 허용하는 방식에 의하지 않고 AI 기술 및 기타 자동화된 수단(자율형 프로그램(봇), 로봇, 스파이더, 스크레이퍼, 크롤러, 인공지능 에이전트 등)을 이용하여 쿠팡 서비스에 접근하거나 이용할 수 없습니다. 이용자는 쿠팡의 접근 통제를 회피하거나 자신의 신원을 은폐해서는 안 됩니다.

원문: [이용자 고지사항, AI 이용 정책 개정 예정 안내](https://partners.coupangeats.com/news/policies/12688/)

사전 서면 승인을 받았거나 쿠팡이 따로 허용한 방식이 아니면 크롤러로 쿠팡에 접속하는 것 자체가 정책에 어긋납니다. requests나 Selenium으로 짠 코드도 아래에서 소개할 제 Actor도 여기에 해당합니다. 그러니 쿠팡이 따로 허용한 방식부터 보겠습니다.

## 쿠팡이 열어 둔 공식 경로 두 가지

### 판매자라면: 쿠팡 Open API

[쿠팡 개발자 센터](https://developers.coupang.com/ko)의 Open API는 쿠팡 판매자(WING) 계정이 있어야 쓸 수 있습니다. WING에서 Access Key와 Secret Key를 발급받고 호출할 서버 IP를 허용 목록에 넣은 뒤 요청마다 HMAC 서명을 붙입니다. 상품 등록과 수정, 주문, 반품, 정산처럼 내 상품과 내 주문을 다루는 API가 중심입니다.

12월 4일에는 판매자용 [카탈로그 상품 검색](https://developers.coupang.com/ko/api/products/coupang-find-search-api?market=KR)이 새로 생겼습니다. 키워드나 바코드(GTIN), 모델번호로 쿠팡 카탈로그를 검색하고 페이지당 최대 50건을 받습니다. 요청에 `SALES_RANK`를 넣으면 상품마다 누적 리뷰 수와 최근 28일 상품 페이지 조회수가 붙습니다. 다만 이 API는 판매자가 이미 있는 카탈로그 상품에 판매 정보를 붙일 때 씁니다. 그래서 검색 응답에는 가격이 없고 쇼핑 화면의 검색 순위도 없습니다. 가격 범위는 상세 조회에서만 나옵니다.

### 제휴 링크를 만든다면: 쿠팡 파트너스 Open API

쿠팡 파트너스에 가입해 승인을 받으면 파트너스 사이트에서 Open API용 HMAC 키를 발급받을 수 있습니다. 이 API로 상품 검색 결과를 제휴 링크와 함께 받아 블로그나 앱에 붙입니다. 호출 한도와 받을 수 있는 필드는 파트너스 Open API 문서에 있는데 로그인해야 보입니다. 저는 그 문서를 공개 페이지로 확인하지 못해 한도 숫자는 적지 않았습니다.

### 공식 경로로 안 되는 것

판매자도 아니고 제휴 링크를 만들 것도 아니라면 두 API는 쓸 수 없거나 목적에 맞지 않습니다. 또 두 API 모두 쇼핑 화면의 검색 결과를 그대로 주지는 않습니다. 어떤 검색어에서 광고를 뺀 몇 번째 자리에 어떤 상품이 있는지, 그 상품의 판매가와 할인율과 로켓배송 표시가 어제와 어떻게 달라졌는지 같은 질문은 공식 API로 답하기 어렵습니다.

## requests로 직접 요청하면

2026년 12월 18일 오후 6시에 이 글을 쓰는 PC에서 requests 기본 설정(헤더 없이)으로 쿠팡 검색 페이지(`https://www.coupang.com/np/search?q=선크림`)에 한 번 요청했습니다. 0.1초 만에 403 Forbidden이 왔고 본문은 Akamai 서버(`AkamaiGHost`)가 보낸 385바이트짜리 “Access Denied” HTML이었습니다. 응답과 상관없이 직접 짠 크롤러도 사전 승인 없는 자동화 수단이라 위 정책에 해당합니다.

## 그래도 검색 결과가 필요할 때: Apify Actor

제가 만든 [Coupang Search & Price Change API](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h)는 검색어를 넣으면 쿠팡 검색 결과에서 상품마다 순위, 판매가, 평점, 리뷰 수, 로켓배송과 품절 여부를 JSON으로 돌려줍니다. 사실대로 적으면 이 Actor는 쿠팡의 사전 서면 승인 없이 공개 검색 결과 페이지를 읽고 Apify의 Web Unblocker 프록시를 거쳐 접속합니다. 위 정책이 말하는 자동화된 수단에 해당하니 쓰기 전에 정책 원문과 쓰려는 용도를 보고 판단해 주세요.

### 파이썬(apify-client)

```python
import os
from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])
run = client.actor("studio001/coupang-search-scraper").call(run_input={
    "queries": ["선크림"],
    "maxProductsPerQuery": 20,
})
for item in client.dataset(run.default_dataset_id).iterate_items():
    print(item.get("organicRank"), item.get("productName"), item.get("salePrice"))
```

`pip install apify-client`로 설치하고 Apify 콘솔에서 받은 API 토큰을 `APIFY_TOKEN` 환경 변수에 넣은 뒤 실행합니다. 입력 항목은 모두 선택입니다. 아무것도 넣지 않으면 기본값(검색어 “선크림”, 검색어당 20개, 광고 제외)으로 돕니다.

apify-client 3.0(2026년 5월)부터 `call()`은 딕셔너리가 아니라 `Run` 객체를 돌려줍니다. 그래서 데이터셋 ID를 `run.default_dataset_id`로 읽습니다. 3.0 이전 예제처럼 `run["defaultDatasetId"]`로 읽으면 3.x에서는 `TypeError: 'Run' object is not subscriptable`로 멈춥니다.

### cURL

결과를 한 번에 받으려면 `run-sync-get-dataset-items`를 씁니다. 실행이 끝날 때까지 기다렸다가 결과 배열을 그대로 돌려줍니다.

```bash
curl -X POST "https://api.apify.com/v2/acts/studio001~coupang-search-scraper/run-sync-get-dataset-items" \
  -H "Authorization: Bearer $APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"queries":["선크림"],"maxProductsPerQuery":20}'
```

맥이나 리눅스의 bash 기준입니다. 윈도의 Git Bash에서는 curl이 `-d` 안의 한글을 UTF-8이 아니라 CP949로 보내니 입력 JSON을 UTF-8 파일로 저장해 `-d @input.json`으로 넘기세요.

### 출력 예

2026년 12월 18일 오후 6시 3분에 위 파이썬 코드를 그대로 돌렸습니다(Python 3.14, apify-client 3.6.0). 실행 ID는 `aNya1FGkT7J90bIMA`입니다. 47초 만에 끝나 결과 20행이 왔습니다. 과금 이벤트는 실행 시작(`apify-actor-start`) 1번, 상품(`product-scraped`) 20번입니다. Free 등급 가격으로 계산하면 $0.00005 + 20 × $0.00099, 약 $0.02입니다. 터미널에는 이렇게 찍힙니다(앞 세 줄).

```text
1 닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개 21910
2 더마인드 백탁없는 눈시림없는 끈적임없는 데일리 수분 선크림 순한 대용량 멀티 썬크림 SPF50 PA+++, 2개, 250ml 13690
3 라운드랩 자작나무 수분 선크림 SPF50+ PA++++, 1개, 50ml 16970
```

첫 행의 필드 일부는 이렇습니다.

```json
{
  "query": "선크림",
  "organicRank": 1,
  "productId": "1473062788",
  "itemId": "19169252950",
  "vendorItemId": "80265071820",
  "productName": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개",
  "salePrice": 21910,
  "originalPrice": 48000,
  "discountRate": 54,
  "rating": 5,
  "reviewCount": 59605,
  "isRocket": true,
  "isSoldOut": false,
  "deliveryDateText": "내일(토) 도착",
  "status": "ok"
}
```

이어서 cURL 예도 한 번 돌렸습니다(실행 ID `hnERny7TTeWSegDbW`). 10초쯤 뒤 20행이 JSON 배열로 왔습니다. 과금 이벤트도 실행 시작 1번, 상품 20번이었습니다.

행마다 `query`, `organicRank`, `productId`, `itemId`, `vendorItemId`, `productName`, `productUrl`, `salePrice`, `rating`, `reviewCount`, `isRocket`, `isSoldOut`, `status` 같은 필드가 들어 있습니다.

### 상품 상세가 필요하면

옵션, 배송 예정일, 판매자 같은 상세 정보는 [Coupang Search & Detail API](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h)의 `detail` 모드로 받습니다. 상품 주소나 숫자 상품 ID를 넣습니다.

```json
{
  "mode": "detail",
  "productUrls": ["https://www.coupang.com/vp/products/1473062788"]
}
```

## 비용

2026년 12월 18일에 Apify 공개 API로 읽은 가격입니다. 같은 검색 결과를 주는 다른 개발자의 Actor 하나를 나란히 적었습니다.

| 항목 | 이 글의 검색 Actor | zen-studio의 Coupang Search Scraper |
|---|---:|---:|
| 검색 결과 1,000건(Free 등급) | $0.99 | $4.99 |
| 검색 결과 1,000건(Gold 등급) | $0.79 | $3.99 |
| 결과 행마다 붙는 데이터셋 요금 | 없음 | 1,000행에 $0.01 |
| 실행 1번의 시작 요금 | $0.00005(기본 메모리 256MB라 1회) | $0.01($0.005, 기본 메모리 2GB라 2회) |

실행 시작 요금은 메모리 1GB까지는 한 번, 그 위로는 1GB마다 한 번 더 붙습니다([Apify 문서](https://docs.apify.com/platform/actors/publishing/monetize/pay-per-event?fpr=fp2m8h)). 상세 정보는 상세 Actor에서 1건당 Free 등급 $0.007, Gold 등급 $0.0055입니다.

검색어가 막히거나 실패하거나 결과가 비면 그 검색어에는 상품 요금이 붙지 않습니다. 막히거나 실패한 검색어는 그 검색어를 적은 진단 행 하나가 요금 없이 남습니다. 실행 시작 요금은 그대로 붙습니다. Apify 무료 플랜은 카드 없이 가입할 수 있고 매달 $5어치 사용량을 줍니다([Apify 요금](https://apify.com/pricing?fpr=fp2m8h)).

## 다음 단계

- 매일 아침 순위와 가격 변화만 Slack으로 받고 싶다면: [매일 아침 쿠팡 검색 결과를 어제와 대조하는 일, Slack 알림으로 줄이기](https://dev.to/yeongjunyoo/maeil-acim-kupang-geomsaeg-gyeolgwareul-eojewa-daejohaneun-il-slack-alrimeuro-juligi-1idi)
- 필드 설명과 다른 Actor와의 가격 비교: [Coupang Search & Product Detail API (쿠팡 크롤러)](https://studio001.co.kr/apis/coupang-scraper-api.html), [Coupang Scraper API Pricing (쿠팡 크롤링 비용)](https://studio001.co.kr/apis/coupang-scraper-api-pricing.html)
- Apify Store 페이지: [Coupang Search & Price Change API](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h)

이 글은 2026년 12월 18일 [Velog](https://velog.io/@yeongjunyoo/coupang-crawling-api-2026-12)에 처음 실었습니다.
