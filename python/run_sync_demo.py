"""Run a Studio 001 Actor synchronously and print its dataset items.

The script calls the Apify API endpoint ``run-sync-get-dataset-items`` with an
``Authorization: Bearer`` header. Apify starts a normal run of the Actor, waits
for it to finish (up to 300 seconds) and returns the run's dataset items in the
same HTTP response. Only the Python standard library is needed.

Usage:
    export APIFY_TOKEN="your_apify_token"
    python run_sync_demo.py --actor email --email "security@stripe.com"
    python run_sync_demo.py --actor youtube --url "https://www.youtube.com/watch?v=aircAruvnKk"
    python run_sync_demo.py --actor hotels --query "hotels in Tokyo"

MCP clients can call the same Actors as tools named ``studio001--<slug>``
through ``https://mcp.apify.com?tools=studio001/<slug>`` (see ../mcp/).
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any
from urllib.error import HTTPError
from urllib.request import Request, urlopen

RUN_SYNC_URL = "https://api.apify.com/v2/acts/studio001~{slug}/run-sync-get-dataset-items"

ACTORS: dict[str, str] = {
    "hotels": "google-hotels-multi-ota-monitor",
    "youtube": "youtube-transcript-chapters-pro-api",
    "email": "b2b-email-finder-smtp-mx-verifier",
    "ads": "google-ads-transparency-direct-rpc",
    "naver": "naver-blog-cafe-pro-scraper",
    "oliveyoung": "oliveyoung-global-kr-beauty-api",
    "ats": "ats-jobs-direct-api",
    "ytchannel": "youtube-channel-search-pro-api",
    "similarweb": "similarweb-traffic-channel-intel-api",
    "aeo": "ai-search-aeo-brand-monitor",
}


def run_sync(slug: str, token: str, run_input: dict[str, Any], timeout: int = 330) -> tuple[int, list[dict[str, Any]]]:
    """Start one run and return (HTTP status, dataset items)."""
    req = Request(
        RUN_SYNC_URL.format(slug=slug),
        data=json.dumps(run_input).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "studio001-run-sync-demo/1.0",
        },
        method="POST",
    )
    try:
        with urlopen(req, timeout=timeout) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except HTTPError as err:
        detail = err.read().decode("utf-8", "replace")[:500]
        raise SystemExit(f"HTTP {err.code} from studio001/{slug}: {detail}") from None


def main() -> int:
    parser = argparse.ArgumentParser(description="Run a Studio 001 Actor with Apify's run-sync-get-dataset-items API.")
    parser.add_argument("--actor", choices=sorted(ACTORS), default="email")
    parser.add_argument("--url", default="https://www.youtube.com/watch?v=aircAruvnKk")
    parser.add_argument("--email", default="security@stripe.com")
    parser.add_argument("--query", default="hotels in Tokyo")
    parser.add_argument("--domain", default="apify.com")
    parser.add_argument("--max-charge-usd", type=float, default=0.25, help="Spending cap passed as maxTotalChargeUsd.")
    args = parser.parse_args()

    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        print("Error: set the APIFY_TOKEN environment variable first.", file=sys.stderr)
        return 1

    inputs: dict[str, dict[str, Any]] = {
        "hotels": {"queries": [args.query], "maxResultsPerQuery": 3, "includeAllOtaOffers": False},
        "youtube": {"urls": [args.url], "includeChapters": True, "includeSegments": False, "outputFormats": ["plainText"]},
        "email": {"emailsToVerify": [args.email]},
        "ads": {"domains": [args.domain], "maxAdsPerTarget": 5},
        "naver": {"queries": ["올리브영 세럼"], "sources": ["blog"], "maxPostsPerQuery": 3, "includeFullContent": False, "includeComments": False},
        "oliveyoung": {"mode": "search", "storefront": "global", "queries": ["serum"], "maxProductsPerQuery": 5},
        "ats": {"boards": ["greenhouse:stripe"], "maxJobsPerBoard": 5, "includeDescription": False},
        "ytchannel": {"queries": ["AI automation"], "maxChannelsPerQuery": 5},
        "similarweb": {"domains": [args.domain], "maxConcurrency": 1},
        "aeo": {"queries": ["best crm software for small business"], "brandNames": ["HubSpot"], "engines": ["google_aio"]},
    }
    run_input = dict(inputs[args.actor], maxTotalChargeUsd=args.max_charge_usd)
    slug = ACTORS[args.actor]

    status, items = run_sync(slug, token, run_input)
    print(f"HTTP {status}: {len(items)} dataset item(s) from studio001/{slug}")
    if items:
        print(json.dumps(items[0], ensure_ascii=False, indent=2)[:1500])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
