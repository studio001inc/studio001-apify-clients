import { resolveClient, runActor } from './run.js';

export { ActorRunError } from './run.js';

/** Apify Actor IDs wrapped by this package (all published by Studio 001). */
export const ACTORS = Object.freeze({
  products: 'studio001/oliveyoung-global-kr-beauty-api',
  reviews: 'studio001/oliveyoung-reviews-scraper',
});

/**
 * Olive Young (올리브영) data through Studio 001's Apify Actors.
 * Runs are billed to the Apify account that owns the token.
 */
export class OliveYoungScraper {
  constructor(options = {}) {
    this.client = resolveClient(options);
    this.runOptions = { ...(options.runOptions ?? {}) };
  }

  /** Raw access to the products Actor (`mode: 'search' | 'best_sellers' | 'popular_keywords'`). */
  products(input = {}, options = {}) {
    return runActor(this.client, ACTORS.products, input, { ...this.runOptions, ...options });
  }

  /** Keyword search on the Global store (USD) and/or the Korean store (KRW). */
  search(input = {}, options = {}) {
    return this.products({ ...input, mode: 'search' }, options);
  }

  /** Olive Young Global Top 100 best sellers. */
  bestSellers(input = {}, options = {}) {
    return this.products({ ...input, mode: 'best_sellers' }, options);
  }

  /** Trending search keywords on Olive Young Global. */
  popularKeywords(input = {}, options = {}) {
    return this.products({ ...input, mode: 'popular_keywords' }, options);
  }

  /** Customer reviews by product ID, product URL or keyword, with rating histograms. */
  reviews(input = {}, options = {}) {
    return runActor(this.client, ACTORS.reviews, input, { ...this.runOptions, ...options });
  }

  /** Runs any Actor with this client and returns its dataset items. */
  runActor(actorId, input = {}, options = {}) {
    return runActor(this.client, actorId, input, { ...this.runOptions, ...options });
  }
}

export default OliveYoungScraper;
