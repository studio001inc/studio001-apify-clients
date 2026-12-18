"""Pipeline: Discover YouTube channels (#10) -> pull recent RSS videos -> extract RAG transcripts (#2).

Usage:
    export APIFY_TOKEN="your_apify_token"
    python youtube_channel_to_transcript.py --query "AI automation" --max-channels 3 --videos-per-channel 2
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

# apify-client 3.x: call() returns a Run object (2.x returned a dict keyed "defaultDatasetId")
from apify_client import ApifyClient

CHANNEL_ACTOR = "studio001/youtube-channel-search-pro-api"
TRANSCRIPT_ACTOR = "studio001/youtube-transcript-chapters-pro-api"

ATOM_NS = {"atom": "http://www.w3.org/2005/Atom"}


def get_client() -> ApifyClient:
    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        raise RuntimeError("APIFY_TOKEN environment variable is required.")
    return ApifyClient(token)


def fetch_latest_rss_video_urls(rss_url: str, limit: int = 2) -> list[str]:
    """Read latest video watch URLs from a YouTube channel Atom RSS feed (0 proxy cost)."""
    if not rss_url:
        return []
    req = Request(rss_url, headers={"User-Agent": "studio001-apify-clients/1.0"})
    with urlopen(req, timeout=15) as resp:
        xml_bytes = resp.read()
    root = ET.fromstring(xml_bytes)
    urls: list[str] = []
    for entry in root.findall("atom:entry", ATOM_NS):
        link = entry.find("atom:link", ATOM_NS)
        href = link.attrib.get("href", "").strip() if link is not None else ""
        if href:
            urls.append(href)
        if len(urls) >= limit:
            break
    return urls


def run_pipeline(
    *,
    queries: list[str],
    max_channels: int = 3,
    min_subscribers: int = 1000,
    videos_per_channel: int = 2,
    languages: list[str] | None = None,
    max_charge_usd: float = 1.0,
) -> dict[str, Any]:
    client = get_client()

    ch_run = client.actor(CHANNEL_ACTOR).call(
        run_input={
            "queries": queries,
            "maxChannelsPerQuery": max_channels,
            "minSubscribers": min_subscribers,
            "maxTotalChargeUsd": max_charge_usd / 2.0,
        }
    )
    if not ch_run or not ch_run.default_dataset_id:
        raise RuntimeError(f"{CHANNEL_ACTOR} run failed or returned no defaultDatasetId.")
    channels = [
        c
        for c in client.dataset(ch_run.default_dataset_id).list_items().items
        if c.get("status") == "ok" and c.get("rssUrl")
    ]

    video_urls: list[str] = []
    for ch in channels:
        try:
            video_urls.extend(fetch_latest_rss_video_urls(str(ch["rssUrl"]), limit=videos_per_channel))
        except Exception:
            continue
    video_urls = list(dict.fromkeys(video_urls))

    transcripts: list[dict[str, Any]] = []
    if video_urls:
        tr_run = client.actor(TRANSCRIPT_ACTOR).call(
            run_input={
                "urls": video_urls,
                "languages": languages or ["en", "ko", "ja"],
                "includeChapters": True,
                "includeSegments": False,
                "outputFormats": ["chapterMarkdown", "plainText"],
                "maxTotalChargeUsd": max_charge_usd / 2.0,
            }
        )
        if not tr_run or not tr_run.default_dataset_id:
            raise RuntimeError(f"{TRANSCRIPT_ACTOR} run failed or returned no defaultDatasetId.")
        transcripts = client.dataset(tr_run.default_dataset_id).list_items().items

    return {
        "channelsFound": len(channels),
        "videoUrlsQueued": len(video_urls),
        "transcriptsExtracted": sum(1 for t in transcripts if t.get("status") == "ok"),
        "channels": channels,
        "transcripts": transcripts,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="YouTube Channel Discovery -> RSS -> Chaptered Transcripts pipeline.")
    parser.add_argument("--query", action="append", help="Topic query or @handle (repeatable).")
    parser.add_argument("--max-channels", type=int, default=3, help="Max channels per query.")
    parser.add_argument("--min-subscribers", type=int, default=1000, help="Minimum subscriber count.")
    parser.add_argument("--videos-per-channel", type=int, default=2, help="Recent RSS videos per channel.")
    parser.add_argument("--max-charge-usd", type=float, default=1.0, help="Combined PPE spend cap in USD.")
    parser.add_argument("--json", action="store_true", help="Print full JSON output.")
    args = parser.parse_args(argv)

    result = run_pipeline(
        queries=args.query or ["AI automation"],
        max_channels=args.max_channels,
        min_subscribers=args.min_subscribers,
        videos_per_channel=args.videos_per_channel,
        max_charge_usd=args.max_charge_usd,
    )

    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 0

    print(
        f"Channels: {result['channelsFound']} | Videos queued: {result['videoUrlsQueued']} | "
        f"Transcripts extracted: {result['transcriptsExtracted']}"
    )
    for t in result["transcripts"]:
        print(
            f"- [{t.get('status')}] {t.get('channelName')} — {t.get('title')} "
            f"({t.get('wordCount', 0)} words, ~{t.get('estimatedTokens', 0)} tokens, {t.get('chapterCount', 0)} chapters)"
        )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
