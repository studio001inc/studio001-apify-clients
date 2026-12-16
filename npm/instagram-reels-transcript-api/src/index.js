import { resolveClient, runActor } from './run.js';

export { ActorRunError } from './run.js';

/** Apify Actor ID wrapped by this package (published by Studio 001). */
export const ACTORS = Object.freeze({
  transcripts: 'studio001/instagram-reels-ai-transcript-hook-extractor',
});

/**
 * Instagram Reels transcripts and opening hooks through Studio 001's Apify Actor.
 * Runs are billed to the Apify account that owns the token.
 */
export class InstagramReelsTranscript {
  constructor(options = {}) {
    this.client = resolveClient(options);
    this.runOptions = { ...(options.runOptions ?? {}) };
  }

  /** Transcribes public Reels from URLs, shortcodes, creator handles or an upstream dataset. */
  transcribe(input = {}, options = {}) {
    return runActor(this.client, ACTORS.transcripts, input, { ...this.runOptions, ...options });
  }

  /** Transcribes one Reel URL (or shortcode) and returns its row, or null when the run returned none. */
  async transcribeReel(reelUrl, input = {}, options = {}) {
    if (typeof reelUrl !== 'string' || !reelUrl.trim()) {
      throw new TypeError('transcribeReel(reelUrl) needs a Reel URL or shortcode string');
    }
    const result = await this.transcribe({ ...input, reelUrls: [reelUrl.trim()] }, options);
    return result.items[0] ?? null;
  }

  /** Discovers public Reels on creator profiles and transcribes them. */
  transcribeHandles(handles, input = {}, options = {}) {
    const list = Array.isArray(handles) ? handles : [handles];
    return this.transcribe({ ...input, handles: list }, options);
  }

  /** Runs any Actor with this client and returns its dataset items. */
  runActor(actorId, input = {}, options = {}) {
    return runActor(this.client, actorId, input, { ...this.runOptions, ...options });
  }
}

export default InstagramReelsTranscript;
