# coupang-scraper

Track Coupang (쿠팡) search rankings, prices and product details from Node.js.

`coupang-scraper` is a small typed client for three [Studio 001](https://apify.com/studio001?fpr=fp2m8h) Actors on Apify. You bring your own `APIFY_TOKEN`, and runs are billed to your Apify account.

## Install

```bash
npm install coupang-scraper
```

Node.js 18 or later. ESM only. TypeScript types included. The only runtime dependency is the official [`apify-client`](https://www.npmjs.com/package/apify-client).

## Quick start

```js
import { CoupangScraper } from 'coupang-scraper';

const coupang = new CoupangScraper({ token: process.env.APIFY_TOKEN });
const { items } = await coupang.search({ queries: ['선크림'], maxProductsPerQuery: 5 });
for (const p of items) console.log(p.organicRank, p.productName, p.salePrice);
```

Get a token in Apify Console under Settings > API & Integrations.

## Output from a real run (2026-12-16)

First row of the quick start call above (selected fields):

```json
{
  "query": "선크림",
  "rank": 1,
  "organicRank": 1,
  "productId": "1473062788",
  "productName": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개",
  "salePrice": 19170,
  "originalPrice": 48000,
  "discountRate": 60,
  "unitPriceText": "10ml당 2,739원",
  "rating": 5,
  "reviewCount": 59547,
  "isRocket": true,
  "isAd": false,
  "badges": ["ROCKET", "TOMORROW", "COU_PICK"],
  "deliveryDateText": "내일(목) 도착",
  "productUrl": "https://www.coupang.com/vp/products/1473062788?itemId=19169252950&vendorItemId=80265071820",
  "status": "ok"
}
```

The same product from `productDetails({ inputDatasetId: search.datasetId, maxProducts: 2 })`:

```json
{
  "productId": "1473062788",
  "itemId": "19169252950",
  "vendorItemId": "80265071820",
  "title": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개",
  "salePrice": 19170,
  "originalPrice": 48000,
  "discountPct": 60.1,
  "rocketType": "ROCKET_DELIVERY",
  "rating": 4.7,
  "reviewCount": 59547,
  "categoryPath": "쿠팡 홈 > 뷰티 > 선케어/태닝 > 선케어 > 선케어/선크림/선로션",
  "options": [
    { "name": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 35ml, 2개", "itemId": "19169252950", "vendorItemId": "80265071820", "salePrice": 19170, "soldOut": false, "selected": true },
    { "name": "닥터지 그린 마일드 업 선 플러스 SPF50+ PA++++, 50ml, 1개", "itemId": "18819073603", "vendorItemId": "94483169162", "salePrice": 15500, "soldOut": false, "selected": false }
  ],
  "status": "ok"
}
```

## Methods

| Method | Apify Actor | Rows |
|---|---|---|
| `search(input, options?)` | [`studio001/coupang-search-scraper`](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h) | Search results with `rank`, `organicRank`, prices, Rocket flags, reviews |
| `productDetails(input, options?)` | [`studio001/coupang-product-detail-scraper`](https://apify.com/studio001/coupang-product-detail-scraper?fpr=fp2m8h) | Product pages with options, seller, category, images, stock |
| `searchDetailPro(input, options?)` | [`studio001/coupang-search-detail-pro-api`](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h) | Search or detail rows from one Actor (`mode` is `search` or `detail`) |
| `runActor(actorId, input, options?)` | any Actor | Raw rows |

Each method waits for the run and resolves to `{ items, runId, datasetId, status, consoleUrl, run }`. Input fields match the Actor input schemas and are typed in `src/index.d.ts`.

### Search, then fetch details

```js
const search = await coupang.search({ queries: ['선크림'], maxProductsPerQuery: 5 });
const details = await coupang.productDetails({ inputDatasetId: search.datasetId, maxProducts: 2 });
```

### Price and rank changes since the last run

```js
const today = await coupang.search({
  queries: ['선크림'],
  previousDatasetId: lastRun.datasetId, // datasetId of an earlier search()
  onlyChanges: true,
});
// rows carry changeType ('new' | 'changed' | 'unchanged'), priceChange, rankChange
```

### Run options

The second argument goes to Apify, not to the Actor:

| Option | Meaning |
|---|---|
| `maxTotalChargeUsd` | Upper limit in USD on what the run may charge your account |
| `limit` | Download at most this many rows into `items` |
| `memory`, `timeout`, `build` | Override the Actor's run settings |
| `waitSecs` | Stop waiting after N seconds (the run keeps going on Apify) |
| `throwOnFailure` | Default `true`: throw `ActorRunError` on FAILED, ABORTED or TIMED-OUT |

Pass `runOptions` to the constructor to apply them to every call. You can also pass your own `ApifyClient` as `{ client }`.

## Pricing

Checked on 2026-12-16 through the public Apify API (`pricingInfos` of each Actor). Price per 1,000 events by Apify discount tier:

| Actor | Event | Free | Bronze | Silver | Gold |
|---|---|---:|---:|---:|---:|
| coupang-search-scraper | product scraped | $0.99 | $0.95 | $0.85 | $0.79 |
| coupang-product-detail-scraper | product detail | $6.20 | $6.00 | $5.90 | $5.80 |
| coupang-search-detail-pro-api | product scraped | $2.00 | $2.00 | $1.70 | $1.40 |
| coupang-search-detail-pro-api | product detail | $7.00 | $6.50 | $6.00 | $5.50 |

Each run also has an Actor start event of $0.00005 (one per GB of memory, at least one). The event descriptions state that blocked, failed or empty targets are charged $0. Prices can change; the Store pages show the current ones.

## Limits

- Coupang Korea (www.coupang.com) only. Rows show what Coupang displayed during the run; prices, coupons and delivery promises change often.
- A run takes 40 to 50 seconds even for a few products (the 5-product quick start took 41, 47 and 51 seconds in three runs on 2026-12-16, and 2 detail pages took 43 seconds). Put several keywords in one call rather than making many small calls.
- Search returns up to 100 products per keyword (5 pages). A detail run takes up to 100 SKUs, and `inputDatasetId` reads up to 1,000 rows.
- `rating` in search rows is the star value shown on the result page (5 above). The detail page gives the decimal rating (4.7 for the same product).
- Rows whose `status` is not `ok` describe a blocked, empty or invalid target. Filter on `status === 'ok'` when you only want products.
- You need an Apify account. This package is not affiliated with Coupang.

## 한국어 안내

쿠팡 검색 순위와 가격, 로켓배송 여부, 상품 상세를 Node.js 코드에서 받아 오는 클라이언트입니다. 수집은 Apify에 공개된 Studio 001 Actor가 하고 요금은 내 `APIFY_TOKEN` 계정으로 청구됩니다.

```js
import { CoupangScraper } from 'coupang-scraper';

const coupang = new CoupangScraper({ token: process.env.APIFY_TOKEN });
const { items } = await coupang.search({ queries: ['선크림'], maxProductsPerQuery: 5 });
for (const p of items) console.log(p.organicRank, p.productName, p.salePrice);
```

- `search()`는 키워드마다 광고를 뺀 순위(`organicRank`), 판매가, 할인율, 리뷰 수, 로켓배송 표시를 돌려줍니다.
- `productDetails()`에 상품 URL을 넣거나 `search()` 결과의 `datasetId`를 넘기면 옵션별 가격, 품절 여부, 카테고리가 채워집니다.
- 지난 실행의 `datasetId`를 `previousDatasetId`로 넘기면 가격이나 순위가 바뀐 상품만 받을 수 있습니다.
- 요금(2026-12-16 Apify 공개 API 확인)은 검색 상품 1,000개에 0.79에서 0.99달러, 상세 1,000건에 5.80에서 6.20달러이고 Apify 요금제 구간에 따라 달라집니다. 차단되거나 결과가 없는 대상은 과금하지 않는다고 이벤트 설명에 적혀 있습니다.
- 실행 한 번에 상품 몇 개만 받아도 40초에서 50초가 걸립니다. 키워드는 여러 개를 한 호출에 묶어 넘기는 편이 낫습니다.
- 쿠팡 한국 사이트만 다룹니다. 이 패키지는 쿠팡과 관계가 없습니다.

## Links

- Apify Store: [Coupang Search](https://apify.com/studio001/coupang-search-scraper?fpr=fp2m8h), [Coupang Product Detail](https://apify.com/studio001/coupang-product-detail-scraper?fpr=fp2m8h), [Coupang Search & Detail Pro](https://apify.com/studio001/coupang-search-detail-pro-api?fpr=fp2m8h)
- Guide and examples: https://studio001.co.kr/apis/coupang-scraper-api.html
- Source: https://github.com/studio001inc/studio001-apify-clients/tree/main/npm/coupang-scraper
- Issues: https://github.com/studio001inc/studio001-apify-clients/issues

## License

MIT
