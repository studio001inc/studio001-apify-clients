import { resolveClient, runActor } from './run.js';

export { ActorRunError } from './run.js';

/** Apify Actor IDs wrapped by this package (all published by Studio 001). */
export const ACTORS = Object.freeze({
  search: 'studio001/coupang-search-scraper',
  productDetails: 'studio001/coupang-product-detail-scraper',
  searchDetailPro: 'studio001/coupang-search-detail-pro-api',
});

/**
 * Coupang (쿠팡) data through Studio 001's Apify Actors.
 * Runs are billed to the Apify account that owns the token.
 */
export class CoupangScraper {
  constructor(options = {}) {
    this.client = resolveClient(options);
    this.runOptions = { ...(options.runOptions ?? {}) };
  }

  /** Keyword search: organic rank, price, Rocket flags, reviews, optional change tracking. */
  search(input = {}, options = {}) {
    return runActor(this.client, ACTORS.search, input, { ...this.runOptions, ...options });
  }

  /** Product detail pages by URL, product ID or a dataset from search(). */
  productDetails(input = {}, options = {}) {
    return runActor(this.client, ACTORS.productDetails, input, { ...this.runOptions, ...options });
  }

  /** Search and detail in one Actor (`mode: 'search' | 'detail'`, dataset chaining). */
  searchDetailPro(input = {}, options = {}) {
    return runActor(this.client, ACTORS.searchDetailPro, input, { ...this.runOptions, ...options });
  }

  /** Runs any Actor with this client and returns its dataset items. */
  runActor(actorId, input = {}, options = {}) {
    return runActor(this.client, actorId, input, { ...this.runOptions, ...options });
  }
}

export default CoupangScraper;
