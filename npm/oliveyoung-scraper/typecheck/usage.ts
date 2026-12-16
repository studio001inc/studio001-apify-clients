// Compile-only check of the public types (npm run typecheck). Not shipped.
import OliveYoungScraper, { ACTORS, ActorRunError } from 'oliveyoung-scraper';
import type { OliveYoungProductItem, OliveYoungReviewItem, RunResult } from 'oliveyoung-scraper';

const oy = new OliveYoungScraper({ token: 'apify_api_x' });

export async function usage(): Promise<void> {
  const res: RunResult<OliveYoungProductItem> = await oy.search({ queries: ['sunscreen'], storefront: 'global', maxProductsPerQuery: 5 });
  const price: number | null | undefined = res.items[0]?.salePrice;
  const kr = await oy.search({ queries: ['선크림'], storefront: 'kr' }, { maxTotalChargeUsd: 0.1 });
  const best = await oy.bestSellers({ maxProductsPerQuery: 100 });
  const kw = await oy.popularKeywords();
  const trend: number | null | undefined = kw.items[0]?.rankDiff;
  const reviews: RunResult<OliveYoungReviewItem> = await oy.reviews({ targets: ['GA240824996'], orderBy: 'rating:asc', photoOnly: true });
  const five: number | undefined = reviews.items[0]?.ratingDistribution?.['5'];
  const avg: number | undefined = reviews.items[0]?.ratingDistribution?.averageRating;
  // @ts-expect-error mode is set by search()
  await oy.search({ mode: 'best_sellers' });
  // @ts-expect-error unknown storefront
  await oy.products({ storefront: 'jp' });
  // @ts-expect-error unknown review language
  await oy.reviews({ language: 'ko' });
  void [price, kr, best, trend, five, avg];
}

export const productsId: 'studio001/oliveyoung-global-kr-beauty-api' = ACTORS.products;
export function handle(err: unknown): string | undefined {
  return err instanceof ActorRunError ? err.runId : undefined;
}
