import { ApifyClient } from 'apify-client';

const FAILED_STATUSES = new Set(['FAILED', 'ABORTED', 'TIMED-OUT']);
const PAGE_SIZE = 1000;

/** Error thrown when an Actor run ends FAILED, ABORTED or TIMED-OUT. */
export class ActorRunError extends Error {
  constructor(message, run) {
    super(message);
    this.name = 'ActorRunError';
    this.run = run;
    this.runId = run ? run.id : undefined;
    this.status = run ? run.status : undefined;
  }
}

/** Returns the caller's ApifyClient, or builds one from `token` / APIFY_TOKEN. */
export function resolveClient(options = {}) {
  if (options.client) return options.client;
  const token = options.token ?? process.env.APIFY_TOKEN;
  if (!token) {
    throw new Error(
      'Missing Apify API token. Pass { token } or set the APIFY_TOKEN environment variable '
        + '(Apify Console > Settings > API & Integrations).',
    );
  }
  return new ApifyClient({ ...(options.clientOptions ?? {}), token });
}

function callOptionsFrom(options) {
  const callOptions = { log: options.log === undefined ? null : options.log };
  for (const key of ['waitSecs', 'memory', 'timeout', 'build', 'maxTotalChargeUsd']) {
    if (options[key] !== undefined) callOptions[key] = options[key];
  }
  return callOptions;
}

/** Reads dataset items page by page, up to `limit` items when given. */
export async function listAllItems(client, datasetId, limit) {
  const items = [];
  let offset = 0;
  for (;;) {
    const want = limit === undefined ? PAGE_SIZE : Math.min(PAGE_SIZE, limit - items.length);
    if (want <= 0) break;
    const page = await client.dataset(datasetId).listItems({ clean: true, offset, limit: want });
    const batch = page.items ?? [];
    items.push(...batch);
    offset += batch.length;
    if (batch.length < want) break;
    if (typeof page.total === 'number' && offset >= page.total) break;
  }
  return items;
}

/** Calls an Actor, waits for it to finish and returns its default dataset items. */
export async function runActor(client, actorId, input = {}, options = {}) {
  const run = await client.actor(actorId).call(input, callOptionsFrom(options));
  if (!run) throw new ActorRunError(`Actor ${actorId} returned no run object`, undefined);
  if (options.throwOnFailure !== false && FAILED_STATUSES.has(run.status)) {
    throw new ActorRunError(
      `Actor ${actorId} run ${run.id} finished with status ${run.status}. `
        + `Open https://console.apify.com/view/runs/${run.id} for the log.`,
      run,
    );
  }
  const items = await listAllItems(client, run.defaultDatasetId, options.limit);
  return {
    items,
    runId: run.id,
    datasetId: run.defaultDatasetId,
    status: run.status,
    consoleUrl: `https://console.apify.com/view/runs/${run.id}`,
    run,
  };
}
