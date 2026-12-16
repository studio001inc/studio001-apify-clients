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
  /** Default dataset ID of the run. */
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

/** `global`: global.oliveyoung.com (USD by default, English). `kr`: oliveyoung.co.kr (KRW, Korean). */
export type OliveYoungStorefront = 'global' | 'kr' | 'both';

/** Input of `studio001/oliveyoung-global-kr-beauty-api`. Every field is optional. */
export interface OliveYoungProductsInput {
  /** `search` (keywords), `best_sellers` (Global Top 100) or `popular_keywords` (Global trending terms). Default: `search`. */
  mode?: 'search' | 'best_sellers' | 'popular_keywords';
  /** Product or brand keywords for search mode, for example `["sunscreen"]` or `["선크림"]`. Default: `["serum"]`. */
  queries?: string[];
  /** Default: `global`. */
  storefront?: OliveYoungStorefront;
  /** Products per query or ranking, 1 to 200. Default: 24. */
  maxProductsPerQuery?: number;
  /** Global store currency: USD, JPY, EUR, SGD or GBP. The Korean store always returns KRW. Default: `USD`. */
  currency?: string;
  /** Global store language: `en` or `ja`. Default: `en`. */
  language?: string;
  /** Fetch Global product pages (first 50 rows) to add rating, review count and description. Default: false. */
  includeDetails?: boolean;
  /** Default `{}`: no proxy for the Global store, Korean residential proxy for the Korean store on Apify. */
  proxyConfiguration?: ProxyConfiguration;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
}

/** `OliveYoungProductsInput` without `mode` (set by the helper method). */
export type OliveYoungSearchInput = Omit<OliveYoungProductsInput, 'mode'>;

/** One row of `studio001/oliveyoung-global-kr-beauty-api`. */
export interface OliveYoungProductItem {
  status?: string | null;
  storefront?: 'global' | 'kr' | string | null;
  mode?: 'search' | 'best_sellers' | 'popular_keywords' | string | null;
  query?: string | null;
  rank?: number | null;
  /** Global: `GA...`. Korea: `A000...`. Trending keyword rows: `kw-<rank>`. */
  productId?: string | null;
  /** In `popular_keywords` rows this holds the trending keyword. */
  productName?: string | null;
  originalProductName?: string | null;
  brandName?: string | null;
  originalBrandName?: string | null;
  categoryName?: string | null;
  /** `USD` (or the requested currency) on Global rows, `KRW` on Korean rows. */
  currency?: string | null;
  regularPrice?: number | null;
  salePrice?: number | null;
  discountRate?: number | null;
  /** On `kr` rows this is the store's own evaluation score as returned (9.6 in a test run), not a 5-star value. */
  rating?: number | null;
  reviewCount?: number | null;
  isSoldOut?: boolean | null;
  isBestSeller?: boolean | null;
  todaySpecial?: boolean | null;
  quickDelivery?: boolean | null;
  imageUrl?: string | null;
  productUrl?: string | null;
  /** `popular_keywords` rows only: rank movement reported by the store. */
  rankDiff?: number | null;
  [key: string]: unknown;
}

/** Input of `studio001/oliveyoung-reviews-scraper`. Every field is optional. */
export interface OliveYoungReviewsInput {
  /**
   * Product IDs (`GA240824996`), Olive Young Global product URLs, keywords (`sunscreen`, `선크림`)
   * or `bestsellers`. Default: `["GA240824996", "sunscreen"]`.
   */
  targets?: string[];
  /** Translation language for review text and option names: `en` or `ja`. Default: `en`. */
  language?: 'en' | 'ja';
  /** Default: `created_at:desc`. */
  orderBy?: 'created_at:desc' | 'rating:desc' | 'rating:asc';
  /** Only reviews with photos. Default: false. */
  photoOnly?: boolean;
  /** Minimum star rating, 1 to 5. Default: 1. */
  minRating?: number;
  /** Reviews per product, 1 to 500. Default: 20. */
  maxReviewsPerProduct?: number;
  /** Products resolved per keyword or `bestsellers` target, 1 to 10. Default: 2. */
  maxProductsPerKeyword?: number;
  /** Add the 1 to 5 star histogram, total count and average to each row. Default: true. */
  includeRatingDistribution?: boolean;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
  /** Default: no proxy. */
  proxyConfiguration?: ProxyConfiguration;
}

/** Star histogram returned with `includeRatingDistribution`. */
export interface OliveYoungRatingDistribution {
  '1'?: number;
  '2'?: number;
  '3'?: number;
  '4'?: number;
  '5'?: number;
  totalCount?: number;
  averageRating?: number;
  [key: string]: unknown;
}

/** One row of `studio001/oliveyoung-reviews-scraper`. */
export interface OliveYoungReviewItem {
  status?: string | null;
  errorCode?: string | null;
  error?: string | null;
  note?: string | null;
  reviewId?: string | null;
  productId?: string | null;
  productName?: string | null;
  brandName?: string | null;
  productUrl?: string | null;
  optionId?: string | null;
  optionName?: string | null;
  isOnlyOption?: boolean | null;
  /** 1 to 5. */
  rating?: number | null;
  /** Review text in the requested `language`. */
  contents?: string | null;
  language?: string | null;
  images?: string[] | null;
  imageCount?: number | null;
  isPhotoReview?: boolean | null;
  isAssociatedReview?: boolean | null;
  isPublished?: boolean | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  totalReviewCount?: number | null;
  ratingDistribution?: OliveYoungRatingDistribution | null;
  /** The `targets` entry this row came from. */
  sourceTarget?: string | null;
  /** How the target was resolved, for example `direct_id`. */
  resolvedVia?: string | null;
  idempotency_key?: string | null;
  scrapedAt?: string | null;
  [key: string]: unknown;
}

export declare const ACTORS: Readonly<{
  products: 'studio001/oliveyoung-global-kr-beauty-api';
  reviews: 'studio001/oliveyoung-reviews-scraper';
}>;

export declare class OliveYoungScraper {
  constructor(options?: ClientOptions);
  readonly client: ApifyClient;
  readonly runOptions: RunOptions;
  /** Products Actor with any `mode`. */
  products(input?: OliveYoungProductsInput, options?: RunOptions): Promise<RunResult<OliveYoungProductItem>>;
  /** Keyword search on the Global and/or Korean store. */
  search(input?: OliveYoungSearchInput, options?: RunOptions): Promise<RunResult<OliveYoungProductItem>>;
  /** Olive Young Global Top 100 best sellers. */
  bestSellers(input?: OliveYoungSearchInput, options?: RunOptions): Promise<RunResult<OliveYoungProductItem>>;
  /** Trending search keywords on Olive Young Global (keyword in `productName`). */
  popularKeywords(input?: OliveYoungSearchInput, options?: RunOptions): Promise<RunResult<OliveYoungProductItem>>;
  /** Customer reviews with optional rating histogram. */
  reviews(input?: OliveYoungReviewsInput, options?: RunOptions): Promise<RunResult<OliveYoungReviewItem>>;
  /** Runs any Actor with this client and returns its dataset rows. */
  runActor<T = Record<string, unknown>>(actorId: string, input?: Record<string, unknown>, options?: RunOptions): Promise<RunResult<T>>;
}

export default OliveYoungScraper;
