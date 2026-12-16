// Compile-only check of the public types (npm run typecheck). Not shipped.
import InstagramReelsTranscript, { ACTORS, ActorRunError } from 'instagram-reels-transcript-api';
import type { ReelTranscriptItem, RunResult, TranscriptSegment } from 'instagram-reels-transcript-api';

const ig = new InstagramReelsTranscript({ token: 'apify_api_x' });

export async function usage(): Promise<void> {
  const res: RunResult<ReelTranscriptItem> = await ig.transcribe({ reelUrls: ['https://www.instagram.com/reel/DgNoup-u6oz/'], includeSrt: true, chunkWords: 20 });
  const seg: TranscriptSegment | undefined = res.items[0]?.segments?.[0];
  const start: number | undefined = seg?.startSec;
  const words: number | undefined = res.items[0]?.chunks?.[0]?.wordCount;
  const one: ReelTranscriptItem | null = await ig.transcribeReel('DgNoup-u6oz', { language: 'en', hookWindowSeconds: 3 });
  const hook: string | null | undefined = one?.openingHook3s;
  const handles = await ig.transcribeHandles(['ted'], { maxReelsPerHandle: 3 }, { maxTotalChargeUsd: 0.2 });
  const chained = await ig.transcribe({ datasetId: handles.datasetId, transcriptionBackend: 'local_whisper', localWhisperModel: 'small' });
  // @ts-expect-error unknown backend
  await ig.transcribe({ transcriptionBackend: 'openai' });
  // @ts-expect-error reelUrls is set by transcribeReel()
  await ig.transcribeReel('x', { reelUrls: ['y'] });
  void [start, words, hook, chained];
}

export const actorId: 'studio001/instagram-reels-ai-transcript-hook-extractor' = ACTORS.transcripts;
export function handle(err: unknown): string | undefined {
  return err instanceof ActorRunError ? err.status : undefined;
}
