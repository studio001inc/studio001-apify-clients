import type { ActorCallOptions, ActorRun, ApifyClient, ApifyClientOptions } from 'apify-client';

/** Apify Proxy settings accepted by the Actors. */
export interface ProxyConfiguration {
  useApifyProxy?: boolean;
  apifyProxyGroups?: string[];
  apifyProxyCountry?: string;
  proxyUrls?: string[];
}

/** Per-call options. They are passed to Apify, not to the Actor input. */
export interface RunOptions {
  /** Upper limit in USD on what Apify may charge your account for this run. */
  maxTotalChargeUsd?: number;
  /** Memory in MB for the run. Default: the Actor's own setting. */
  memory?: number;
  /** Run timeout in seconds. Default: the Actor's own setting. */
  timeout?: number;
  /** Actor build tag or number. Default: `latest`. */
  build?: string;
  /** Stop waiting after this many seconds (the run keeps going on Apify). Default: wait until it finishes. */
  waitSecs?: number;
  /** Download at most this many dataset rows into `items`. It does not change what the Actor scrapes. */
  limit?: number;
  /** Throw `ActorRunError` when the run ends FAILED, ABORTED or TIMED-OUT. Default: true. */
  throwOnFailure?: boolean;
  /** Where to stream the run log. Default: null (no log streaming). */
  log?: ActorCallOptions['log'];
}

export interface ClientOptions {
  /** Apify API token. Default: `process.env.APIFY_TOKEN`. */
  token?: string;
  /** Use an existing ApifyClient instead of a token. */
  client?: ApifyClient;
  /** Extra ApifyClient constructor options (ignored when `client` is given). */
  clientOptions?: Omit<ApifyClientOptions, 'token'>;
  /** Default RunOptions for every call made by this instance. */
  runOptions?: RunOptions;
}

export interface RunResult<T> {
  /** Rows of the run's default dataset. */
  items: T[];
  runId: string;
  /** Default dataset ID. Pass it to another call (for example `inputDatasetId`) to chain runs. */
  datasetId: string;
  /** Final run status, for example `SUCCEEDED`. */
  status: string;
  /** Apify Console page of the run. */
  consoleUrl: string;
  /** Full run object from the Apify API. */
  run: ActorRun;
}

export declare class ActorRunError extends Error {
  readonly name: 'ActorRunError';
  readonly run: ActorRun | undefined;
  readonly runId: string | undefined;
  readonly status: string | undefined;
}

/** Coupang search sort order: Coupang ranking, lowest price, highest price, best selling, latest. */
export type CoupangSort = 'scoreDesc' | 'salePriceAsc' | 'salePriceDesc' | 'saleCountDesc' | 'latestAsc';

/** Input of `studio001/coupang-search-scraper`. Every field is optional. */
export interface CoupangSearchInput {
  /** Korean or English keywords, for example `["선크림"]`. Default: `["선크림"]`. */
  queries?: string[];
  /** Default: `scoreDesc` (Coupang ranking). */
  sort?: CoupangSort;
  /** Products per keyword, 1 to 100. Default: 20. */
  maxProductsPerQuery?: number;
  /** Result pages per keyword, 1 to 5 (about 50 organic products per page). Default: 1. */
  maxPagesPerQuery?: number;
  /** Drop sponsored placements so `organicRank` is sequential. Default: true. */
  excludeAds?: boolean;
  /** Keep only Rocket Delivery, Rocket Merchant, Rocket Fresh or Rocket Global products. Default: false. */
  rocketOnly?: boolean;
  /** Lower sale price bound in KRW. */
  minPrice?: number;
  /** Upper sale price bound in KRW. */
  maxPrice?: number;
  /** Minimum star rating, 0 to 5. */
  minRating?: number;
  /** Dataset with keywords in its rows (up to 1,000 rows). */
  inputDatasetId?: string;
  /** Field or dot path holding the keyword inside `inputDatasetId` rows. Default: auto-detect. */
  datasetField?: string;
  /** Dataset ID of an earlier run. Rows get `changeType`, `priceChange`, `rankChange` and related fields. */
  previousDatasetId?: string;
  /** Name a monitor instead of passing a dataset. The last snapshot stays in your own Apify account. */
  monitorName?: string;
  /** What counts as an alert: `price_stock` (default), `price_stock_rank`, `any`, `new_removed` or comma-separated reasons. */
  alertOn?: string;
  /** With `previousDatasetId` or `monitorName`, return and bill only the rows that match `alertOn`. Default: false. */
  onlyChanges?: boolean;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
  /** Default: Apify Proxy, group UNBLOCKER. */
  proxyConfiguration?: ProxyConfiguration;
}

/** One row of `studio001/coupang-search-scraper`. Rows with `status` other than `ok` describe a failed or empty query. */
export interface CoupangSearchItem {
  status?: string | null;
  error?: string | null;
  query?: string | null;
  sort?: string | null;
  page?: number | null;
  /** Position on the result page, ads included when `excludeAds` is false. */
  rank?: number | null;
  /** Position among organic (non-ad) results. */
  organicRank?: number | null;
  productId?: string | null;
  itemId?: string | null;
  vendorItemId?: string | null;
  productName?: string | null;
  brandName?: string | null;
  /** `KRW`. */
  currency?: string | null;
  salePrice?: number | null;
  originalPrice?: number | null;
  discountRate?: number | null;
  unitPriceText?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  isAd?: boolean | null;
  isRocket?: boolean | null;
  isRocketMerchant?: boolean | null;
  isRocketGlobal?: boolean | null;
  isTomorrowDelivery?: boolean | null;
  isCoupangPick?: boolean | null;
  freeShipping?: boolean | null;
  isSoldOut?: boolean | null;
  isLowStock?: boolean | null;
  deliveryDateText?: string | null;
  shippingInfoText?: string | null;
  cashbackText?: string | null;
  couponText?: string | null;
  badges?: string[] | null;
  imageUrl?: string | null;
  productUrl?: string | null;
  idempotency_key?: string | null;
  scrapedAt?: string | null;
  /** Set when `previousDatasetId` or `monitorName` is given. `removed` rows have `status: 'removed'` and no product fee. */
  changeType?: 'new' | 'changed' | 'unchanged' | 'removed' | null;
  changedFields?: string[] | null;
  previousValues?: Record<string, unknown> | null;
  priceChange?: number | null;
  priceChangePct?: number | null;
  rankChange?: number | null;
  reviewCountChange?: number | null;
  previousScrapedAt?: string | null;
  [key: string]: unknown;
}

/** One purchasable option (size, count, bundle) listed on a Coupang product page. */
export interface CoupangProductOption {
  name?: string | null;
  itemId?: string | null;
  vendorItemId?: string | null;
  salePrice?: number | null;
  soldOut?: boolean | null;
  /** True for the option the requested URL points to (detail scraper only). */
  selected?: boolean | null;
  [key: string]: unknown;
}

/** Input of `studio001/coupang-product-detail-scraper`. Every field is optional. */
export interface CoupangProductDetailInput {
  /** Product URLs (`/vp/products/...`, `/vm/products/...`) or numeric product IDs. */
  productUrls?: string[];
  /** Dataset ID from `search()` (up to 1,000 rows). Product URLs and item IDs are read from it. */
  inputDatasetId?: string;
  /** Field or dot path holding the URL inside `inputDatasetId` / `datasetItems` rows. Default: auto-detect. */
  datasetUrlField?: string;
  /** Rows supplied inline instead of a dataset. */
  datasetItems?: Array<Record<string, unknown> | string>;
  /** SKUs to fetch per run, 1 to 100. Default: 10. */
  maxProducts?: number;
  /** Dataset ID of an earlier detail run. Rows get `changeType`, `priceChangeAmount`, `isPriceDrop` and related fields. */
  previousDatasetId?: string;
  /** Needs `previousDatasetId`. Leaves unchanged SKUs out of the rows; every SKU the run reads is still billed. Default: false. */
  onlyChanges?: boolean;
  /** Default: Apify Proxy, group UNBLOCKER. */
  proxyConfiguration?: ProxyConfiguration;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
}

/** One row of `studio001/coupang-product-detail-scraper`. */
export interface CoupangProductDetailItem {
  status?: string | null;
  error?: string | null;
  productId?: string | null;
  itemId?: string | null;
  vendorItemId?: string | null;
  title?: string | null;
  brand?: string | null;
  sellerName?: string | null;
  currency?: string | null;
  salePrice?: number | null;
  originalPrice?: number | null;
  discountPct?: number | null;
  unitPrice?: string | null;
  rocketType?: string | null;
  isRocket?: boolean | null;
  isRocketWow?: boolean | null;
  isTomorrowDelivery?: boolean | null;
  freeShipping?: boolean | null;
  isSoldOut?: boolean | null;
  isLowStock?: boolean | null;
  deliveryDateText?: string | null;
  shippingInfoText?: string | null;
  cashbackText?: string | null;
  couponText?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  categoryBreadcrumbs?: string[] | null;
  categoryPath?: string | null;
  options?: CoupangProductOption[] | null;
  specs?: Record<string, string> | null;
  badges?: string[] | null;
  images?: string[] | null;
  imageUrl?: string | null;
  description?: string | null;
  canonicalUrl?: string | null;
  requestedUrl?: string | null;
  idempotency_key?: string | null;
  /** Set when `previousDatasetId` is given. */
  changeType?: string | null;
  changedFields?: string[] | null;
  previousValues?: Record<string, unknown> | null;
  previousScrapedAt?: string | null;
  priceChangeAmount?: number | null;
  priceChangePct?: number | null;
  isPriceDrop?: boolean | null;
  sellerChanged?: boolean | null;
  rocketTypeChanged?: boolean | null;
  stockStatusChanged?: boolean | null;
  baselineDatasetId?: string | null;
  datasetId?: string | null;
  unchangedSkipped?: number | null;
  scrapedAt?: string | null;
  [key: string]: unknown;
}

/** Input of `studio001/coupang-search-detail-pro-api`. Every field is optional. */
export interface CoupangSearchDetailProInput {
  /** `search`: keyword search. `detail`: product pages from `productUrls`, `datasetId` or `datasetItems`. Default: `search`. */
  mode?: 'search' | 'detail';
  /** Keywords for search mode. Default: `["선크림"]` when no product source is given. */
  queries?: string[];
  /** Product URLs or numeric IDs for detail mode. */
  productUrls?: string[];
  /** Upstream dataset (for example from `search()`). Detail mode runs automatically when no keyword is given. */
  datasetId?: string;
  /** Upstream rows supplied inline. */
  datasetItems?: Array<Record<string, unknown> | string>;
  /** Field holding the URL or product ID in upstream rows. Default: auto-detect. */
  datasetUrlField?: string;
  /** Upstream rows loaded from `datasetId`, 1 to 1,000. Default: 100. */
  maxDatasetItems?: number;
  /** Search mode: add the product page to every result. A completed row is billed once, as a detail product. Default: false. */
  includeDetails?: boolean;
  /** Name a monitor instead of passing a dataset. The last snapshot stays in your own Apify account. */
  monitorName?: string;
  /** Dataset ID of an earlier run to compare with. Takes precedence over `monitorName`. */
  previousDatasetId?: string;
  /** What counts as an alert. Default: `price_stock`. */
  alertOn?: 'price_stock' | 'price_stock_rank' | 'any' | 'new_removed';
  /** Needs `queries` and `previousDatasetId` or `monitorName`. Search rows that do not match `alertOn` are neither returned nor billed; product-detail rows always are. Default: false. */
  onlyChanges?: boolean;
  /** Default: `scoreDesc`. */
  sort?: CoupangSort;
  /** Products per keyword in search mode, 1 to 100. Default: 20. */
  maxProductsPerQuery?: number;
  /** Default: true. */
  excludeAds?: boolean;
  /** Default: false. */
  rocketOnly?: boolean;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  /** Default: Apify Proxy, group UNBLOCKER. */
  proxyConfiguration?: ProxyConfiguration;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
}

/** One row of `studio001/coupang-search-detail-pro-api` (search or detail mode). */
export interface CoupangSearchDetailProItem {
  mode?: 'search' | 'detail' | string | null;
  status?: string | null;
  error?: string | null;
  query?: string | null;
  sort?: string | null;
  page?: number | null;
  rank?: number | null;
  organicRank?: number | null;
  productId?: string | null;
  itemId?: string | null;
  vendorItemId?: string | null;
  productName?: string | null;
  brandName?: string | null;
  categoryPath?: string | null;
  currency?: string | null;
  salePrice?: number | null;
  originalPrice?: number | null;
  discountRate?: number | null;
  unitPriceText?: string | null;
  rating?: number | null;
  reviewCount?: number | null;
  isAd?: boolean | null;
  isRocket?: boolean | null;
  isRocketMerchant?: boolean | null;
  isRocketGlobal?: boolean | null;
  isTomorrowDelivery?: boolean | null;
  isCoupangPick?: boolean | null;
  freeShipping?: boolean | null;
  isSoldOut?: boolean | null;
  isLowStock?: boolean | null;
  deliveryDateText?: string | null;
  shippingInfoText?: string | null;
  cashbackText?: string | null;
  couponText?: string | null;
  sellerName?: string | null;
  description?: string | null;
  badges?: string[] | null;
  images?: string[] | null;
  specifications?: Record<string, string> | null;
  options?: CoupangProductOption[] | null;
  imageUrl?: string | null;
  productUrl?: string | null;
  sourceDatasetId?: string | null;
  [key: string]: unknown;
}

export declare const ACTORS: Readonly<{
  search: 'studio001/coupang-search-scraper';
  productDetails: 'studio001/coupang-product-detail-scraper';
  searchDetailPro: 'studio001/coupang-search-detail-pro-api';
}>;

export declare class CoupangScraper {
  constructor(options?: ClientOptions);
  readonly client: ApifyClient;
  readonly runOptions: RunOptions;
  /** Keyword search with organic rank, price, Rocket flags and optional change tracking. */
  search(input?: CoupangSearchInput, options?: RunOptions): Promise<RunResult<CoupangSearchItem>>;
  /** Product detail pages by URL, product ID or a dataset from `search()`. */
  productDetails(input?: CoupangProductDetailInput, options?: RunOptions): Promise<RunResult<CoupangProductDetailItem>>;
  /** Search and detail in one Actor, with dataset chaining. */
  searchDetailPro(input?: CoupangSearchDetailProInput, options?: RunOptions): Promise<RunResult<CoupangSearchDetailProItem>>;
  /** Runs any Actor with this client and returns its dataset rows. */
  runActor<T = Record<string, unknown>>(actorId: string, input?: Record<string, unknown>, options?: RunOptions): Promise<RunResult<T>>;
}

export default CoupangScraper;
