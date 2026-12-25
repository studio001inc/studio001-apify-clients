// Compile-only check of the public types (npm run typecheck). Not shipped.
import CoupangScraper, { ACTORS, ActorRunError } from 'coupang-scraper';
import type { CoupangProductDetailItem, CoupangSearchItem, RunResult } from 'coupang-scraper';

const coupang = new CoupangScraper({ token: 'apify_api_x', runOptions: { maxTotalChargeUsd: 0.5 } });

export async function usage(): Promise<void> {
  const res: RunResult<CoupangSearchItem> = await coupang.search({ queries: ['선크림'], sort: 'salePriceAsc', maxProductsPerQuery: 5 });
  const name: string | null | undefined = res.items[0]?.productName;
  const rank: number | null | undefined = res.items[0]?.organicRank;
  const change: 'new' | 'changed' | 'unchanged' | 'removed' | null | undefined = res.items[0]?.changeType;
  const details = await coupang.productDetails({ inputDatasetId: res.datasetId, maxProducts: 2 }, { limit: 10 });
  const first: CoupangProductDetailItem | undefined = details.items[0];
  const vendorItemId: string | null | undefined = first?.options?.[0]?.vendorItemId;
  const pro = await coupang.searchDetailPro({ mode: 'detail', datasetId: res.datasetId, maxDatasetItems: 1 });
  await coupang.searchDetailPro({ queries: ['선크림'], previousDatasetId: pro.datasetId, alertOn: 'price_stock_rank', onlyChanges: true });
  const spec: string | undefined = pro.items[0]?.specifications?.['용량'];
  const custom = await coupang.runActor<{ url: string }>('someone/other-actor', { a: 1 });
  const url: string | undefined = custom.items[0]?.url;
  // @ts-expect-error unknown sort value
  await coupang.search({ sort: 'cheapest' });
  // @ts-expect-error unknown mode
  await coupang.searchDetailPro({ mode: 'reviews' });
  void [name, rank, change, vendorItemId, spec, url];
}

const searchId: 'studio001/coupang-search-scraper' = ACTORS.search;
export function handle(err: unknown): string | undefined {
  if (err instanceof ActorRunError) return err.runId ?? err.status;
  return searchId;
}
