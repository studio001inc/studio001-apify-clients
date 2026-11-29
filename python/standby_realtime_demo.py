"""Real-time Standby REST (/api/run) & Native Streamable HTTP MCP (/mcp) demo for Studio 001 Actors.

Usage:
    export APIFY_TOKEN="your_apify_token"
    python standby_realtime_demo.py --actor youtube --url "https://www.youtube.com/watch?v=aircAruvnKk"
    python standby_realtime_demo.py --actor email --email "security@stripe.com"
    python standby_realtime_demo.py --actor hotels --query "hotels in Tokyo"
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any
from urllib.request import Request, urlopen

ENDPOINTS: dict[str, dict[str, Any]] = {
    "hotels": {
        "base": "https://studio001--google-hotels-multi-ota-monitor.apify.actor",
        "tool": "search_google_hotels",
    },
    "youtube": {
        "base": "https://studio001--youtube-transcript-chapters-pro-api.apify.actor",
        "tool": "extract_youtube_transcript",
    },
    "email": {
        "base": "https://studio001--b2b-email-finder-smtp-mx-verifier.apify.actor",
        "tool": "verify_b2b_email",
    },
    "similarweb": {
        "base": "https://studio001--similarweb-traffic-channel-intel-api.apify.actor",
        "tool": "analyze_similarweb_domain",
    },
    "aeo": {
        "base": "https://studio001--ai-search-aeo-brand-monitor.apify.actor",
        "tool": "check_ai_search_visibility",
    },
}


def post_json(url: str, token: str, payload: dict[str, Any], timeout: int = 90) -> dict[str, Any]:
    req = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "User-Agent": "studio001-standby-demo/1.0",
        },
        method="POST",
    )
    with urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Call Studio 001 Standby REST & native /mcp endpoints.")
    parser.add_argument("--actor", choices=sorted(ENDPOINTS.keys()), default="email")
    parser.add_argument("--url", default="https://www.youtube.com/watch?v=aircAruvnKk")
    parser.add_argument("--email", default="security@stripe.com")
    parser.add_argument("--query", default="hotels in Tokyo")
    parser.add_argument("--domain", default="apify.com")
    args = parser.parse_args()

    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        print("Error: set APIFY_TOKEN environment variable first.", file=sys.stderr)
        return 1

    cfg = ENDPOINTS[args.actor]
    base = cfg["base"]
    tool = cfg["tool"]

    payload_map = {
        "hotels": {"queries": [args.query], "maxResultsPerQuery": 3, "includeAllOtaOffers": False},
        "youtube": {"url": args.url, "includeChapters": True, "includeSegments": False, "outputFormats": ["plainText"]},
        "email": {"emailsToVerify": [args.email], "smtpMode": "auto"},
        "similarweb": {"domains": [args.domain], "maxConcurrency": 1},
        "aeo": {"queries": ["best crm software for small business"], "brandNames": ["HubSpot"], "engines": ["google_aio"]},
    }
    payload = payload_map[args.actor]

    # 1. Discover tool via native /mcp JSON-RPC 2.0
    tools_resp = post_json(f"{base}/mcp", token, {"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
    print("MCP tools/list:", [t["name"] for t in tools_resp["result"]["tools"]])

    # 2. Invoke via /mcp tools/call OR direct REST POST /api/run
    mcp_call = post_json(
        f"{base}/mcp",
        token,
        {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": tool, "arguments": payload}},
    )
    result_text = mcp_call["result"]["content"][0]["text"]
    print(f"\n[{args.actor}] MCP tools/call response preview:")
    print(result_text[:1000])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
