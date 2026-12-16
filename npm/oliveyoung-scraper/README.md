# oliveyoung-scraper

Pull Olive Young (올리브영) products, best sellers, trending keywords and customer reviews into Node.js.

`oliveyoung-scraper` is a small typed client for two [Studio 001](https://apify.com/studio001?fpr=fp2m8h) Actors on Apify. It covers Olive Young Global (global.oliveyoung.com, USD) and Olive Young Korea (oliveyoung.co.kr, KRW). You bring your own `APIFY_TOKEN`, and runs are billed to your Apify account.

## Install

```bash
npm install oliveyoung-scraper
```

Node.js 18 or later. ESM only. TypeScript types included. The only runtime dependency is the official [`apify-client`](https://www.npmjs.com/package/apify-client).

## Quick start

```js
import { OliveYoungScraper } from 'oliveyoung-scraper';

const oy = new OliveYoungScraper({ token: process.env.APIFY_TOKEN });
const { items } = await oy.search({ queries: ['sunscreen'], storefront: 'global', maxProductsPerQuery: 5 });
for (const p of items) console.log(p.rank, p.brandName, p.productName, p.salePrice, p.currency);
```

Get a token in Apify Console under Settings > API & Integrations.

## Output from real runs (2026-12-16)

`search({ queries: ['sunscreen'], storefront: 'global', maxProductsPerQuery: 5 })`, first row (selected fields):

```json
{
  "storefront": "global",
  "query": "sunscreen",
  "rank": 1,
  "productId": "GA260943503",
  "brandName": "MEDIHEAL",
  "productName": "★2026 AWARDS★MEDIHEAL Toner Pads 100P Double Set (10 Options)",
  "currency": "USD",
  "regularPrice": 47,
  "salePrice": 34.04,
  "discountRate": 27.57,
  "productUrl": "https://global.oliveyoung.com/product/detail?prdtNo=GA260943503",
  "status": "ok"
}
```

`search({ queries: ['선크림'], storefront: 'kr', maxProductsPerQuery: 3 })`, first row:

```json
{
  "storefront": "kr",
  "query": "선크림",
  "rank": 1,
  "productId": "A000001005206",
  "brandName": "Round Lab",
  "productName": "[5년 연속 1등] 라운드랩 자작나무 수분 선크림 50ml 1+1 어워즈 한정기획 (+톤업 선세럼 30ml)",
  "currency": "KRW",
  "regularPrice": 24500,
  "salePrice": 24500,
  "rating": 9.6,
  "reviewCount": 36737,
  "productUrl": "https://www.oliveyoung.co.kr/store/goods/getGoodsDetail.do?goodsNo=A000001005206",
  "status": "ok"
}
```

`reviews({ targets: ['GA240824996'], maxReviewsPerProduct: 3 })`, first row (review text shortened):

```json
{
  "productId": "GA240824996",
  "productName": "★2026 AWARDS★MEDIHEAL Essential Mask Sheet 10ea Set (+1ea) (OY-Exclusive) (9 Options)",
  "optionName": "[SET] Madecassoside Mask Sheet 10ea (+1ea)",
  "rating": 5,
  "contents": "I like it so much after using it. The absorbency is very good. It's better every time I us...",
  "language": "en",
  "createdAt": "2026-12-14T13:15:37Z",
  "totalReviewCount": 1444,
  "ratingDistribution": { "1": 3, "2": 3, "3": 22, "4": 74, "5": 1344, "totalCount": 1446, "averageRating": 4.9 },
  "status": "ok"
}
```

`popularKeywords()` puts the keyword in `productName`. Top three that day: Medicube, fwee, Torriden.

## Methods

| Method | Apify Actor | Rows |
|---|---|---|
| `search(input, options?)` | [`studio001/oliveyoung-global-kr-beauty-api`](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h) | Keyword search on `global`, `kr` or `both` storefronts |
| `bestSellers(input?, options?)` | same Actor | Olive Young Global Top 100 |
| `popularKeywords(input?, options?)` | same Actor | Trending search terms on Olive Young Global |
| `products(input, options?)` | same Actor | Any `mode`, input passed as is |
| `reviews(input, options?)` | [`studio001/oliveyoung-reviews-scraper`](https://apify.com/studio001/oliveyoung-reviews-scraper?fpr=fp2m8h) | Reviews by product ID, product URL or keyword, with star histogram |
| `runActor(actorId, input, options?)` | any Actor | Raw rows |

Each method waits for the run and resolves to `{ items, runId, datasetId, status, consoleUrl, run }`. Input fields match the Actor input schemas and are typed in `src/index.d.ts`.

### Reviews for every product a keyword finds

```js
const { items } = await oy.reviews({
  targets: ['sunscreen'],
  maxProductsPerKeyword: 2,
  maxReviewsPerProduct: 50,
  orderBy: 'rating:asc', // lowest ratings first
});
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
| oliveyoung-global-kr-beauty-api | product or keyword extracted | $0.99 | $0.89 | $0.85 | $0.79 |
| oliveyoung-reviews-scraper | review extracted | $0.99 | $0.89 | $0.85 | $0.79 |

Each run also has an Actor start event of $0.00005 (one per GB of memory, at least one). The event descriptions state that failed, blocked or empty targets are charged $0. Prices can change; the Store pages show the current ones.

## Limits

- Global rows use the requested currency (USD by default) and English or Japanese names. Korean rows are always KRW and Korean.
- On `kr` rows, `rating` is the store's own evaluation score as returned (9.6 above), not a 5-star value. Review rows use 1 to 5 stars.
- `bestSellers()` and `popularKeywords()` read Olive Young Global only.
- Review text comes from Olive Young's own translation (`en` or `ja`); up to 500 reviews per product per run.
- Rows whose `status` is not `ok` describe a failed or empty target. Filter on `status === 'ok'` when you only want data rows.
- You need an Apify account. This package is not affiliated with Olive Young (CJ Olive Young).

## 한국어 안내

올리브영 글로벌몰(달러)과 한국몰(원화)의 상품 검색, 글로벌 베스트셀러 100, 인기 검색어, 고객 리뷰를 Node.js 코드에서 받아 오는 클라이언트입니다. 수집은 Apify에 공개된 Studio 001 Actor가 하고 요금은 내 `APIFY_TOKEN` 계정으로 청구됩니다.

```js
import { OliveYoungScraper } from 'oliveyoung-scraper';

const oy = new OliveYoungScraper({ token: process.env.APIFY_TOKEN });
const { items } = await oy.search({ queries: ['선크림'], storefront: 'kr', maxProductsPerQuery: 5 });
for (const p of items) console.log(p.rank, p.brandName, p.productName, p.salePrice);
```

- `storefront`를 `global`로 두면 글로벌몰, `kr`로 두면 한국몰, `both`로 두면 두 곳을 함께 검색합니다.
- `reviews()`에는 상품 번호(`GA240824996`), 글로벌몰 상품 URL, 검색어를 섞어 넣을 수 있고 별점 분포(`ratingDistribution`)가 행마다 붙습니다.
- 한국몰 행의 `rating`은 사이트가 주는 평가 점수 그대로라서 5점 만점 값이 아닙니다(위 예시는 9.6).
- 요금(2026-12-16 Apify 공개 API 확인)은 상품이나 리뷰 1,000건에 0.79에서 0.99달러이고 Apify 요금제 구간에 따라 달라집니다. 실패하거나 결과가 없는 대상은 과금하지 않는다고 이벤트 설명에 적혀 있습니다.
- 이 패키지는 올리브영(CJ올리브영)과 관계가 없습니다.

## Links

- Apify Store: [Olive Young Scraper](https://apify.com/studio001/oliveyoung-global-kr-beauty-api?fpr=fp2m8h), [Olive Young Reviews Scraper](https://apify.com/studio001/oliveyoung-reviews-scraper?fpr=fp2m8h)
- Guide and examples: https://studio001.co.kr/apis/oliveyoung-scraper-api.html
- Source: https://github.com/studio001inc/studio001-apify-clients/tree/main/npm/oliveyoung-scraper
- Issues: https://github.com/studio001inc/studio001-apify-clients/issues

## License

MIT
