"""Find the lowest OTA price per hotel using Studio 001's Google Hotels Multi-OTA Monitor.

Usage:
    export APIFY_TOKEN="your_apify_token"
    python hotels_lowest_ota.py --query "hotels in Tokyo" --max-results 10 --ota-limit 5
"""

from __future__ import annotations

import argparse
from datetime import date, timedelta
import json
import os
import sys
from typing import Any

# apify-client 3.x: call() returns a Run object (2.x returned a dict keyed "defaultDatasetId")
from apify_client import ApifyClient

ACTOR_SLUG = "studio001/google-hotels-multi-ota-monitor"


def get_client() -> ApifyClient:
    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        raise RuntimeError("APIFY_TOKEN environment variable is required.")
    return ApifyClient(token)


def fetch_lowest_ota_hotels(
    *,
    queries: list[str],
    check_in: str,
    check_out: str,
    adults: int = 2,
    currency: str = "USD",
    max_results: int = 10,
    ota_limit: int = 5,
    min_rating: float | None = None,
    max_price: float | None = None,
    max_charge_usd: float | None = 1.0,
) -> list[dict[str, Any]]:
    client = get_client()
    run_input: dict[str, Any] = {
        "queries": queries,
        "checkIn": check_in,
        "checkOut": check_out,
        "adults": adults,
        "currency": currency,
        "maxResultsPerQuery": max_results,
        "includeAllOtaOffers": ota_limit > 0,
        "maxOtaEntitiesPerQuery": ota_limit,
    }
    if min_rating is not None:
        run_input["minRating"] = min_rating
    if max_price is not None:
        run_input["maxPricePerNight"] = max_price
    if max_charge_usd is not None:
        run_input["maxTotalChargeUsd"] = max_charge_usd

    run = client.actor(ACTOR_SLUG).call(run_input=run_input)
    if not run:
        raise RuntimeError("Actor run failed to start.")
    items = client.dataset(run.default_dataset_id).list_items().items

    ranked: list[dict[str, Any]] = []
    for hotel in items:
        offers = hotel.get("otaOffers") or []
        cheapest_offer = min(
            (o for o in offers if o.get("nightlyPrice") is not None),
            key=lambda o: float(o["nightlyPrice"]),
            default=None,
        )
        official_offer = next((o for o in offers if o.get("isOfficialSite")), None)
        ranked.append(
            {
                "name": hotel.get("name"),
                "query": hotel.get("query"),
                "checkIn": hotel.get("checkIn"),
                "checkOut": hotel.get("checkOut"),
                "currency": hotel.get("currency", currency),
                "lowestPrice": hotel.get("lowestPrice"),
                "totalPrice": hotel.get("totalPrice"),
                "lowestOta": hotel.get("lowestOta") or (cheapest_offer or {}).get("provider"),
                "otaCount": hotel.get("otaCount", len(offers)),
                "officialPrice": (official_offer or {}).get("nightlyPrice"),
                "freeCancellation": bool((cheapest_offer or {}).get("freeCancellation")),
                "rating": hotel.get("rating"),
                "reviewCount": hotel.get("reviewCount"),
                "bookingUrl": (cheapest_offer or {}).get("bookingUrl"),
            }
        )

    ranked.sort(key=lambda h: float(h["lowestPrice"]) if h.get("lowestPrice") is not None else 1e9)
    return ranked


def main(argv: list[str] | None = None) -> int:
    default_in = (date.today() + timedelta(days=21)).isoformat()
    default_out = (date.today() + timedelta(days=23)).isoformat()

    parser = argparse.ArgumentParser(description="Find lowest OTA rates with Google Hotels Multi-OTA Monitor.")
    parser.add_argument("--query", action="append", help="Hotel search query (repeatable).")
    parser.add_argument("--check-in", default=default_in, help=f"Check-in YYYY-MM-DD (default: {default_in}).")
    parser.add_argument("--check-out", default=default_out, help=f"Check-out YYYY-MM-DD (default: {default_out}).")
    parser.add_argument("--adults", type=int, default=2, help="Number of adult guests.")
    parser.add_argument("--currency", default="USD", help="Currency code (USD, EUR, KRW, JPY...).")
    parser.add_argument("--max-results", type=int, default=10, help="Max hotels per query.")
    parser.add_argument("--ota-limit", type=int, default=5, help="Top N hotels per query for deep OTA matrix.")
    parser.add_argument("--min-rating", type=float, default=None, help="Minimum hotel rating filter.")
    parser.add_argument("--max-price", type=float, default=None, help="Max nightly price filter.")
    parser.add_argument("--max-charge-usd", type=float, default=1.0, help="Hard PPE budget cap in USD.")
    parser.add_argument("--json", action="store_true", help="Print JSON output instead of summary lines.")
    args = parser.parse_args(argv)

    queries = args.query or ["hotels in Tokyo"]
    rows = fetch_lowest_ota_hotels(
        queries=queries,
        check_in=args.check_in,
        check_out=args.check_out,
        adults=args.adults,
        currency=args.currency,
        max_results=args.max_results,
        ota_limit=args.ota_limit,
        min_rating=args.min_rating,
        max_price=args.max_price,
        max_charge_usd=args.max_charge_usd,
    )

    if args.json:
        print(json.dumps(rows, indent=2, ensure_ascii=False))
        return 0

    print(f"Found {len(rows)} hotels ({args.check_in} -> {args.check_out}):")
    for h in rows:
        price = f"{h['currency']} {h['lowestPrice']}" if h.get("lowestPrice") is not None else "N/A"
        ota = h.get("lowestOta") or "Direct/Unknown"
        off = f" | Official: {h['officialPrice']}" if h.get("officialPrice") is not None else ""
        fc = " [Free Cancel]" if h.get("freeCancellation") else ""
        print(f"- {h.get('name')} | {price}/night via {ota} ({h.get('otaCount')} OTAs){off}{fc}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
