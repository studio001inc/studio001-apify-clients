import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import CoupangScraperDefault, { ACTORS, ActorRunError, CoupangScraper } from '../src/index.js';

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

describe('CoupangScraper', () => {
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
      search: 'studio001/coupang-search-scraper',
      productDetails: 'studio001/coupang-product-detail-scraper',
      searchDetailPro: 'studio001/coupang-search-detail-pro-api',
    });
    assert.equal(CoupangScraperDefault, CoupangScraper);
  });

  it('needs a token or a client', () => {
    assert.throws(() => new CoupangScraper(), /APIFY_TOKEN/);
  });

  it('reads APIFY_TOKEN from the environment', () => {
    process.env.APIFY_TOKEN = 'apify_api_test';
    const coupang = new CoupangScraper();
    assert.equal(typeof coupang.client.actor, 'function');
  });

  it('search() calls the search Actor with the input as given', async () => {
    const client = mockClient({ items: [{ productName: 'a', organicRank: 1, status: 'ok' }] });
    const coupang = new CoupangScraper({ client });
    const input = { queries: ['선크림'], maxProductsPerQuery: 5, excludeAds: true };
    const res = await coupang.search(input);
    assert.equal(client.calls.length, 1);
    assert.equal(client.calls[0].id, 'studio001/coupang-search-scraper');
    assert.deepEqual(client.calls[0].input, input);
    assert.equal(client.calls[0].opts.log, null);
    assert.deepEqual(res.items, [{ productName: 'a', organicRank: 1, status: 'ok' }]);
    assert.equal(res.runId, 'RUN123');
    assert.equal(res.datasetId, 'DS456');
    assert.equal(res.status, 'SUCCEEDED');
    assert.equal(res.consoleUrl, 'https://console.apify.com/view/runs/RUN123');
  });

  it('productDetails() and searchDetailPro() hit their own Actors', async () => {
    const client = mockClient();
    const coupang = new CoupangScraper({ client });
    await coupang.productDetails({ inputDatasetId: 'DS456', maxProducts: 2 });
    await coupang.searchDetailPro({ mode: 'detail', datasetId: 'DS456' });
    assert.deepEqual(client.calls.map((c) => c.id), [
      'studio001/coupang-product-detail-scraper',
      'studio001/coupang-search-detail-pro-api',
    ]);
    assert.deepEqual(client.calls[0].input, { inputDatasetId: 'DS456', maxProducts: 2 });
  });

  it('passes run options to Apify and keeps limit local', async () => {
    const client = mockClient({ items: [1, 2, 3].map((n) => ({ n })) });
    const coupang = new CoupangScraper({ client, runOptions: { maxTotalChargeUsd: 0.5, memory: 512 } });
    const res = await coupang.search({}, { timeout: 120, limit: 2, memory: 1024 });
    const opts = client.calls[0].opts;
    assert.equal(opts.maxTotalChargeUsd, 0.5);
    assert.equal(opts.memory, 1024);
    assert.equal(opts.timeout, 120);
    assert.equal('limit' in opts, false);
    assert.equal(res.items.length, 2);
  });

  it('pages through large datasets', async () => {
    const items = Array.from({ length: 2500 }, (_, i) => ({ i }));
    const client = mockClient({ items });
    const res = await new CoupangScraper({ client }).search();
    assert.equal(res.items.length, 2500);
    assert.deepEqual(client.listCalls.map((c) => [c.offset, c.limit]), [[0, 1000], [1000, 1000], [2000, 1000]]);
    assert.ok(client.listCalls.every((c) => c.id === 'DS456' && c.clean === true));
  });

  it('stops at limit across pages', async () => {
    const items = Array.from({ length: 2500 }, (_, i) => ({ i }));
    const client = mockClient({ items });
    const res = await new CoupangScraper({ client }).search({}, { limit: 1500 });
    assert.equal(res.items.length, 1500);
    assert.deepEqual(client.listCalls.map((c) => [c.offset, c.limit]), [[0, 1000], [1000, 500]]);
  });

  it('throws ActorRunError on a failed run unless told not to', async () => {
    const client = mockClient({ status: 'FAILED', items: [{ status: 'error' }] });
    const coupang = new CoupangScraper({ client });
    await assert.rejects(coupang.search(), (err) => {
      assert.ok(err instanceof ActorRunError);
      assert.equal(err.runId, 'RUN123');
      assert.equal(err.status, 'FAILED');
      return true;
    });
    const res = await coupang.search({}, { throwOnFailure: false });
    assert.equal(res.status, 'FAILED');
    assert.equal(res.items.length, 1);
  });
});
