import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import OliveYoungScraperDefault, { ACTORS, ActorRunError, OliveYoungScraper } from '../src/index.js';

function mockClient({ status = 'SUCCEEDED', items = [] } = {}) {
  const calls = [];
  const listCalls = [];
  return {
    calls,
    listCalls,
    actor(id) {
      return {
        async call(input, opts) {
          calls.push({ id, input, opts });
          return { id: 'RUN123', status, defaultDatasetId: 'DS456', usageTotalUsd: 0.001 };
        },
      };
    },
    dataset(id) {
      return {
        async listItems(opts) {
          listCalls.push({ id, ...opts });
          const page = items.slice(opts.offset, opts.offset + opts.limit);
          return { items: page, total: items.length, offset: opts.offset, limit: opts.limit, count: page.length };
        },
      };
    },
  };
}

describe('OliveYoungScraper', () => {
  let savedToken;
  beforeEach(() => {
    savedToken = process.env.APIFY_TOKEN;
    delete process.env.APIFY_TOKEN;
  });
  afterEach(() => {
    if (savedToken === undefined) delete process.env.APIFY_TOKEN;
    else process.env.APIFY_TOKEN = savedToken;
  });

  it('exports the Studio 001 Actor IDs', () => {
    assert.deepEqual({ ...ACTORS }, {
      products: 'studio001/oliveyoung-global-kr-beauty-api',
      reviews: 'studio001/oliveyoung-reviews-scraper',
    });
    assert.equal(OliveYoungScraperDefault, OliveYoungScraper);
  });

  it('needs a token or a client', () => {
    assert.throws(() => new OliveYoungScraper(), /APIFY_TOKEN/);
  });

  it('reads APIFY_TOKEN from the environment', () => {
    process.env.APIFY_TOKEN = 'apify_api_test';
    assert.equal(typeof new OliveYoungScraper().client.actor, 'function');
  });

  it('search(), bestSellers() and popularKeywords() set the mode', async () => {
    const client = mockClient();
    const oy = new OliveYoungScraper({ client });
    await oy.search({ queries: ['sunscreen'], storefront: 'global', mode: 'best_sellers' });
    await oy.bestSellers({ maxProductsPerQuery: 10 });
    await oy.popularKeywords();
    assert.ok(client.calls.every((c) => c.id === 'studio001/oliveyoung-global-kr-beauty-api'));
    assert.deepEqual(client.calls.map((c) => c.input), [
      { queries: ['sunscreen'], storefront: 'global', mode: 'search' },
      { maxProductsPerQuery: 10, mode: 'best_sellers' },
      { mode: 'popular_keywords' },
    ]);
  });

  it('products() passes the input unchanged', async () => {
    const client = mockClient();
    await new OliveYoungScraper({ client }).products({ mode: 'popular_keywords', language: 'ja' });
    assert.deepEqual(client.calls[0].input, { mode: 'popular_keywords', language: 'ja' });
  });

  it('reviews() calls the reviews Actor and returns rows', async () => {
    const rows = [{ reviewId: '1', rating: 5, status: 'ok' }];
    const client = mockClient({ items: rows });
    const res = await new OliveYoungScraper({ client }).reviews({ targets: ['GA240824996'], maxReviewsPerProduct: 3 });
    assert.equal(client.calls[0].id, 'studio001/oliveyoung-reviews-scraper');
    assert.deepEqual(client.calls[0].input, { targets: ['GA240824996'], maxReviewsPerProduct: 3 });
    assert.equal(client.calls[0].opts.log, null);
    assert.deepEqual(res.items, rows);
    assert.equal(res.datasetId, 'DS456');
    assert.equal(res.consoleUrl, 'https://console.apify.com/view/runs/RUN123');
  });

  it('merges default and per-call run options', async () => {
    const client = mockClient({ items: [{ a: 1 }, { a: 2 }] });
    const oy = new OliveYoungScraper({ client, runOptions: { maxTotalChargeUsd: 0.2, build: 'latest' } });
    const res = await oy.search({}, { waitSecs: 60, limit: 1 });
    assert.deepEqual(client.calls[0].opts, { log: null, waitSecs: 60, build: 'latest', maxTotalChargeUsd: 0.2 });
    assert.equal(res.items.length, 1);
  });

  it('pages through large datasets', async () => {
    const client = mockClient({ items: Array.from({ length: 1001 }, (_, i) => ({ i })) });
    const res = await new OliveYoungScraper({ client }).reviews();
    assert.equal(res.items.length, 1001);
    assert.deepEqual(client.listCalls.map((c) => [c.offset, c.limit]), [[0, 1000], [1000, 1000]]);
  });

  it('throws ActorRunError on an aborted run', async () => {
    const client = mockClient({ status: 'ABORTED' });
    await assert.rejects(new OliveYoungScraper({ client }).search(), (err) => {
      assert.ok(err instanceof ActorRunError);
      assert.equal(err.status, 'ABORTED');
      assert.match(err.message, /RUN123/);
      return true;
    });
  });
});
