# instagram-reels-transcript-api

Turn public Instagram Reels into transcripts, opening hooks and subtitles from Node.js.

`instagram-reels-transcript-api` is a small typed client for the [Instagram Reels Transcript Scraper](https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h) Actor by [Studio 001](https://apify.com/studio001?fpr=fp2m8h) on Apify. You bring your own `APIFY_TOKEN`, and runs are billed to your Apify account.

## Install

```bash
npm install instagram-reels-transcript-api
```

Node.js 18 or later. ESM only. TypeScript types included. The only runtime dependency is the official [`apify-client`](https://www.npmjs.com/package/apify-client).

## Quick start

```js
import { InstagramReelsTranscript } from 'instagram-reels-transcript-api';

const ig = new InstagramReelsTranscript({ token: process.env.APIFY_TOKEN });
const reel = await ig.transcribeReel('https://www.instagram.com/reel/DgNoup-u6oz/');
console.log(reel?.hookType, reel?.openingHook3s);
console.log(reel?.transcript);
```

Get a token in Apify Console under Settings > API & Integrations.

## Output from a real run (2026-12-16)

`transcribe({ reelUrls: ['https://www.instagram.com/reel/DgNoup-u6oz/'], includeSrt: true, chunkWords: 20 })` (selected fields, transcript and segments shortened):

```json
{
  "shortcode": "DgNoup-u6oz",
  "url": "https://www.instagram.com/reel/DgNoup-u6oz/",
  "ownerUsername": "ted",
  "durationSeconds": 63.37,
  "language": "en",
  "hasSpeech": true,
  "hookType": "story_or_statement",
  "openingHook3s": "If you want to get offline and reconnect with your friends, try creating your own ritual.",
  "speakingRateWps": 2.6,
  "wordCount": 165,
  "transcript": "If you want to get offline and reconnect with your friends, try creating your own ritual. A ritual is a shared, unnecess...",
  "segments": [
    { "startSec": 0, "endSec": 5.32, "text": "If you want to get offline and reconnect with your friends, try creating your own ritual." },
    { "startSec": 5.32, "endSec": 9.84, "text": "A ritual is a shared, unnecessary act that makes us feel at home." }
  ],
  "status": "ok"
}
```

The same row also had `srt` (subtitle text) and `chunks` (about 20 words each, with start and end seconds).

## Methods

| Method | What it does |
|---|---|
| `transcribe(input, options?)` | Runs the Actor with any input: `reelUrls`, `handles`, `datasetId` or `datasetItems` |
| `transcribeReel(url, input?, options?)` | One Reel URL or shortcode in, one row (or `null`) out |
| `transcribeHandles(handles, input?, options?)` | Finds public Reels on creator profiles, then transcribes them |
| `runActor(actorId, input, options?)` | Runs any Actor with the same client |

`transcribe()` and `transcribeHandles()` wait for the run and resolve to `{ items, runId, datasetId, status, consoleUrl, run }`. Input fields match the Actor input schema and are typed in `src/index.d.ts`.

### Latest Reels of a creator

```js
const { items } = await ig.transcribeHandles(['ted'], { maxReelsPerHandle: 5, includeSrt: true });
for (const r of items.filter((r) => r.status === 'ok')) console.log(r.url, r.hookType, r.openingHook3s);
```

### Reels found by another Apify scraper

```js
const { items } = await ig.transcribe({ datasetId: 'YOUR_INSTAGRAM_SCRAPER_DATASET_ID', maxItems: 50 });
```

Useful input fields: `language` (ISO code or `auto`), `hookWindowSeconds` (default 3.5), `includeTimestampedText`, `includeSrt`, `chunkWords`, `localWhisperModel` (`tiny`, `base`, `small`), and `groqApiKey` if you want to use your own Groq key.

### Run options

The last argument goes to Apify, not to the Actor:

| Option | Meaning |
|---|---|
| `maxTotalChargeUsd` | Upper limit in USD on what the run may charge your account |
| `limit` | Download at most this many rows into `items` |
| `memory`, `timeout`, `build` | Override the Actor's run settings |
| `waitSecs` | Stop waiting after N seconds (the run keeps going on Apify) |
| `throwOnFailure` | Default `true`: throw `ActorRunError` on FAILED, ABORTED or TIMED-OUT |

Pass `runOptions` to the constructor to apply them to every call. You can also pass your own `ApifyClient` as `{ client }`.

## Pricing

Checked on 2026-12-16 after the extra audio minute event went live (09:52 UTC), through the public Apify API (`pricingInfos` of the Actor). Price per 1,000 events by Apify discount tier:

| Event | Free | Bronze | Silver | Gold |
|---|---:|---:|---:|---:|
| reel transcribed | $5.00 | $5.00 | $4.50 | $3.80 |
| extra audio minute | $3.00 | $3.00 | $3.00 | $3.00 |

Each run also has an Actor start event of $0.00005 per GB of memory (the Actor's default is 1,024 MB, so one event). The event description states that only public Reels with detected speech are charged. The extra audio minute is charged once per started minute of audio beyond the first 61 seconds, only on charged Reels the built-in Whisper transcribed (never when you pass your own Groq key), and each row's `billedExtraMinutes` shows it. On the Free tier a 45-second Reel costs $0.005, a 90-second Reel $0.008, and a 150-second Reel $0.011. Prices can change; the Store page shows the current ones.

## Limits

- Public Reels only. Private, removed or blocked Reels come back as rows with a `status` such as `private_or_unavailable`, `rate_limited` or `blocked_or_challenge`; the Actor does not log in and does not retry security challenges.
- Reels without speech come back with `status: 'no_speech_detected'` and `hasSpeech: false`.
- Transcripts come from Whisper speech recognition (the run above used `local_faster_whisper_base`), so names and slang can be misheard. Check important quotes against the video.
- Handle discovery only sees Reels that the public profile page shows.
- Every call starts a new Apify run. One Reel took between 13 and 103 seconds end to end in four runs on 2026-12-16, so allow for slow starts.
- You need an Apify account. This package is not affiliated with Instagram or Meta.

## Links

- Apify Store: https://apify.com/studio001/instagram-reels-ai-transcript-hook-extractor?fpr=fp2m8h
- Guide and examples: https://studio001.co.kr/apis/instagram-reels-transcript-api.html
- Source: https://github.com/studio001inc/studio001-apify-clients/tree/main/npm/instagram-reels-transcript-api
- Issues: https://github.com/studio001inc/studio001-apify-clients/issues

## License

MIT
