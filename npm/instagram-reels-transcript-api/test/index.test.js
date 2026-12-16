import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';

import InstagramReelsTranscriptDefault, { ACTORS, ActorRunError, InstagramReelsTranscript } from '../src/index.js';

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

const ROW = {
  shortcode: 'DgNoup-u6oz',
  status: 'ok',
  hookType: 'story_or_statement',
  openingHook3s: 'If you want to get offline...',
  transcript: 'If you want to get offline...',
};

describe('InstagramReelsTranscript', () => {
  let savedToken;
  beforeEach(() => {
    savedToken = process.env.APIFY_TOKEN;
    delete process.env.APIFY_TOKEN;
  });
  afterEach(() => {
    if (savedToken === undefined) delete process.env.APIFY_TOKEN;
    else process.env.APIFY_TOKEN = savedToken;
  });

  it('exports the Studio 001 Actor ID', () => {
    assert.deepEqual({ ...ACTORS }, { transcripts: 'studio001/instagram-reels-ai-transcript-hook-extractor' });
    assert.equal(InstagramReelsTranscriptDefault, InstagramReelsTranscript);
  });

  it('needs a token or a client', () => {
    assert.throws(() => new InstagramReelsTranscript(), /APIFY_TOKEN/);
  });

  it('reads APIFY_TOKEN from the environment', () => {
    process.env.APIFY_TOKEN = 'apify_api_test';
    assert.equal(typeof new InstagramReelsTranscript().client.actor, 'function');
  });

  it('transcribe() passes the input to the Actor', async () => {
    const client = mockClient({ items: [ROW] });
    const input = { reelUrls: ['https://www.instagram.com/reel/DgNoup-u6oz/'], includeSrt: true, chunkWords: 20 };
    const res = await new InstagramReelsTranscript({ client }).transcribe(input);
    assert.equal(client.calls[0].id, 'studio001/instagram-reels-ai-transcript-hook-extractor');
    assert.deepEqual(client.calls[0].input, input);
    assert.equal(client.calls[0].opts.log, null);
    assert.deepEqual(res.items, [ROW]);
    assert.equal(res.runId, 'RUN123');
  });

  it('transcribeReel() sends one URL and returns the row', async () => {
    const client = mockClient({ items: [ROW] });
    const row = await new InstagramReelsTranscript({ client }).transcribeReel('  DgNoup-u6oz ', { language: 'en' });
    assert.deepEqual(client.calls[0].input, { language: 'en', reelUrls: ['DgNoup-u6oz'] });
    assert.deepEqual(row, ROW);
  });

  it('transcribeReel() returns null when the run has no rows and rejects bad input', async () => {
    const client = mockClient({ items: [] });
    const ig = new InstagramReelsTranscript({ client });
    assert.equal(await ig.transcribeReel('DgNoup-u6oz'), null);
    await assert.rejects(ig.transcribeReel(''), TypeError);
    await assert.rejects(ig.transcribeReel(undefined), TypeError);
  });

  it('transcribeHandles() accepts one handle or a list', async () => {
    const client = mockClient();
    const ig = new InstagramReelsTranscript({ client });
    await ig.transcribeHandles('@ted', { maxReelsPerHandle: 3 });
    await ig.transcribeHandles(['ted', 'nasa']);
    assert.deepEqual(client.calls.map((c) => c.input), [
      { maxReelsPerHandle: 3, handles: ['@ted'] },
      { handles: ['ted', 'nasa'] },
    ]);
  });

  it('passes run options to Apify', async () => {
    const client = mockClient();
    await new InstagramReelsTranscript({ client, runOptions: { maxTotalChargeUsd: 1 } }).transcribe({}, { memory: 2048 });
    assert.deepEqual(client.calls[0].opts, { log: null, memory: 2048, maxTotalChargeUsd: 1 });
  });

  it('throws ActorRunError on a timed-out run unless told not to', async () => {
    const client = mockClient({ status: 'TIMED-OUT', items: [ROW] });
    const ig = new InstagramReelsTranscript({ client });
    await assert.rejects(ig.transcribe(), ActorRunError);
    const res = await ig.transcribe({}, { throwOnFailure: false });
    assert.equal(res.status, 'TIMED-OUT');
    assert.deepEqual(res.items, [ROW]);
  });
});
