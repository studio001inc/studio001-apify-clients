import type { ActorCallOptions, ActorRun, ApifyClient, ApifyClientOptions } from 'apify-client';

/** Apify Proxy settings accepted by the Actor. */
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
  /** Download at most this many dataset rows into `items`. It does not change what the Actor processes. */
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

/** Input of `studio001/instagram-reels-ai-transcript-hook-extractor`. Every field is optional. */
export interface ReelsTranscriptInput {
  /** Public Reel or post URLs, or bare shortcodes. */
  reelUrls?: string[];
  /** Public creator handles, `@names` or profile URLs. Profile-visible Reels are discovered without login. */
  handles?: string[];
  /** Dataset ID of a finished Instagram scraper run. Every Reel URL or shortcode in it is transcribed. */
  datasetId?: string;
  /** Rows (or URL strings) passed inline, for example from n8n or another scraper. */
  datasetItems?: Array<Record<string, unknown> | string>;
  /** Field holding the Reel URL or shortcode in dataset rows. Default: auto-detect. */
  datasetUrlField?: string;
  /** Unique Reels per run across all sources, 1 to 5,000. Default: 100. */
  maxItems?: number;
  /** Reels discovered per handle, 1 to 100. Default: 12. */
  maxReelsPerHandle?: number;
  /** ISO 639-1 spoken language (`en`, `es`, `ko`, `ja`) or `auto`. Default: `auto`. */
  language?: string;
  /** Seconds from the start used for `openingHook3s` and `hookType`. Default: 3.5. */
  hookWindowSeconds?: number;
  /** `auto` uses Groq when a Groq key is available, otherwise local faster-whisper. Default: `auto`. */
  transcriptionBackend?: 'auto' | 'groq' | 'local_whisper';
  /** Local faster-whisper model. Default: `base`. */
  localWhisperModel?: 'tiny' | 'base' | 'small';
  /** Add `timestampedText`. Default: false. */
  includeTimestampedText?: boolean;
  /** Add an `srt` subtitle string. Default: false. */
  includeSrt?: boolean;
  /** When above 0, add `chunks` of about this many words. Default: 0. */
  chunkWords?: number;
  /** Your own Groq API key (optional). */
  groqApiKey?: string;
  /** Default: no proxy. */
  proxyConfiguration?: ProxyConfiguration;
  /** Spending cap in USD enforced inside the Actor. */
  maxTotalChargeUsd?: number;
}

/** A transcript segment with start and end times in seconds. */
export interface TranscriptSegment {
  startSec: number;
  endSec: number;
  text: string;
  [key: string]: unknown;
}

/** A word-bounded chunk produced when `chunkWords` is above 0. */
export interface TranscriptChunk {
  chunkIndex: number;
  startSec: number;
  endSec: number;
  text: string;
  wordCount: number;
  [key: string]: unknown;
}

/** One row of the Actor. Rows with `status` other than `ok` explain why a Reel was skipped. */
export interface ReelTranscriptItem {
  /** `ok`, or a reason such as `no_speech_detected`, `private_or_unavailable`, `rate_limited`, `blocked_or_challenge`, `invalid_url`, `max_charge_reached`. */
  status?: string | null;
  error?: string | null;
  shortcode?: string | null;
  url?: string | null;
  ownerUsername?: string | null;
  /** Handle the Reel was discovered from (handle input only). */
  sourceHandle?: string | null;
  caption?: string | null;
  likeCount?: number | null;
  commentCount?: number | null;
  playCount?: number | null;
  durationSeconds?: number | null;
  /** Extra audio minutes charged for this Reel (one per started minute beyond 61 s; 0 on Groq-key Reels and skipped rows). */
  billedExtraMinutes?: number | null;
  /** Detected or requested spoken language. */
  language?: string | null;
  hasSpeech?: boolean | null;
  /** Transcript of the first `hookWindowSeconds`. */
  openingHook3s?: string | null;
  /** Hook category of the opening words. */
  hookType?: 'question' | 'listicle' | 'bold_claim' | 'cta' | 'story_or_statement' | 'short_opener' | 'none' | string | null;
  speakingRateWps?: number | null;
  hookWordCount?: number | null;
  wordCount?: number | null;
  transcript?: string | null;
  segments?: TranscriptSegment[] | null;
  timestampedText?: string | null;
  srt?: string | null;
  chunks?: TranscriptChunk[] | null;
  audioBytes?: number | null;
  isAudioOnlyStream?: boolean | null;
  extractionMethod?: string | null;
  transcriptionBackend?: string | null;
  [key: string]: unknown;
}

export declare const ACTORS: Readonly<{
  transcripts: 'studio001/instagram-reels-ai-transcript-hook-extractor';
}>;

export declare class InstagramReelsTranscript {
  constructor(options?: ClientOptions);
  readonly client: ApifyClient;
  readonly runOptions: RunOptions;
  /** Transcribes public Reels from URLs, shortcodes, handles or an upstream dataset. */
  transcribe(input?: ReelsTranscriptInput, options?: RunOptions): Promise<RunResult<ReelTranscriptItem>>;
  /** Transcribes one Reel and returns its row, or null when the run returned none. */
  transcribeReel(reelUrl: string, input?: Omit<ReelsTranscriptInput, 'reelUrls'>, options?: RunOptions): Promise<ReelTranscriptItem | null>;
  /** Discovers public Reels on creator profiles and transcribes them. */
  transcribeHandles(handles: string | string[], input?: Omit<ReelsTranscriptInput, 'handles'>, options?: RunOptions): Promise<RunResult<ReelTranscriptItem>>;
  /** Runs any Actor with this client and returns its dataset rows. */
  runActor<T = Record<string, unknown>>(actorId: string, input?: Record<string, unknown>, options?: RunOptions): Promise<RunResult<T>>;
}

export default InstagramReelsTranscript;
