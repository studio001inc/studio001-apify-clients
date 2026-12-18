"""Pipeline: Scrape live ATS hiring boards (#9) -> harvest B2B domain emails and check them by syntax and MX/SPF/DMARC (#4).

Mailbox (SMTP) checks run only through your own relay (smtpRelayUrl), so without one no email counts as verified.

Usage:
    export APIFY_TOKEN="your_apify_token"
    python ats_jobs_to_b2b_email.py --board greenhouse:stripe --board ashby:openai --updated-since-hours 168
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from typing import Any
from urllib.parse import urlparse

# apify-client 3.x: call() returns a Run object (2.x returned a dict keyed "defaultDatasetId")
from apify_client import ApifyClient

ATS_ACTOR = "studio001/ats-jobs-direct-api"
EMAIL_ACTOR = "studio001/b2b-email-finder-smtp-mx-verifier"

ATS_HOST_SUFFIXES = (
    "greenhouse.io",
    "lever.co",
    "ashbyhq.com",
    "workdayjobs.com",
)


def get_client() -> ApifyClient:
    token = os.environ.get("APIFY_TOKEN", "").strip()
    if not token:
        raise RuntimeError("APIFY_TOKEN environment variable is required.")
    return ApifyClient(token)


def extract_company_domains(jobs: list[dict[str, Any]]) -> list[str]:
    """Infer company corporate domains from job applyUrl / companySlug."""
    domains: list[str] = []
    for job in jobs:
        if job.get("status") != "ok":
            continue
        candidate = ""
        for key in ("applyUrl", "jobUrl"):
            raw = str(job.get(key) or "").strip()
            if not raw:
                continue
            host = (urlparse(raw).hostname or "").lower().removeprefix("www.")
            if host and not any(host.endswith(sfx) for sfx in ATS_HOST_SUFFIXES):
                parts = host.split(".")
                candidate = ".".join(parts[-2:]) if len(parts) >= 2 else host
                break
        if not candidate:
            slug = str(job.get("companySlug") or "").strip().lower()
            if slug and slug.isalnum():
                candidate = f"{slug}.com"
        if candidate and candidate not in domains:
            domains.append(candidate)
    return domains


def run_pipeline(
    *,
    boards: list[str],
    keywords: list[str] | None = None,
    updated_since_hours: float = 0,
    max_jobs_per_board: int = 10,
    remote_only: bool = False,
    smtp_mode: str = "auto",
    max_charge_usd: float = 1.0,
) -> dict[str, Any]:
    client = get_client()

    ats_run = client.actor(ATS_ACTOR).call(
        run_input={
            "boards": boards,
            "maxJobsPerBoard": max_jobs_per_board,
            "includeDescription": False,
            "updatedSinceHours": updated_since_hours,
            "keywords": keywords or [],
            "remoteOnly": remote_only,
            "maxTotalChargeUsd": max_charge_usd / 2.0,
        }
    )
    if not ats_run or not ats_run.default_dataset_id:
        raise RuntimeError(f"{ATS_ACTOR} run failed or returned no defaultDatasetId.")
    jobs = client.dataset(ats_run.default_dataset_id).list_items().items
    domains = extract_company_domains(jobs)

    email_records: list[dict[str, Any]] = []
    if domains:
        email_run = client.actor(EMAIL_ACTOR).call(
            run_input={
                "domainsToHarvest": domains,
                "smtpMode": smtp_mode,
                "crawlPublicPages": True,
                "maxTotalChargeUsd": max_charge_usd / 2.0,
            }
        )
        if not email_run or not email_run.default_dataset_id:
            raise RuntimeError(f"{EMAIL_ACTOR} run failed or returned no defaultDatasetId.")
        email_records = client.dataset(email_run.default_dataset_id).list_items().items

    verified = [
        r
        for r in email_records
        if r.get("verificationStatus") in ("valid", "catch_all_found")
    ]
    return {
        "jobsMatched": sum(1 for j in jobs if j.get("status") == "ok"),
        "domainsExtracted": domains,
        "emailRecordsTotal": len(email_records),
        "verifiedDeliverableCount": len(verified),
        "jobs": jobs,
        "emails": email_records,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="ATS Jobs Direct -> B2B Email Finder & Validator pipeline.")
    parser.add_argument("--board", action="append", help="ATS board (e.g. greenhouse:stripe, lever:spotify, ashby:openai).")
    parser.add_argument("--keyword", action="append", help="Filter job keywords (repeatable).")
    parser.add_argument("--updated-since-hours", type=float, default=0, help="Incremental cron cutoff in hours.")
    parser.add_argument("--max-jobs", type=int, default=10, help="Max jobs per board.")
    parser.add_argument("--remote-only", action="store_true", help="Keep remote jobs only.")
    parser.add_argument("--smtp-mode", default="auto", choices=["auto", "direct", "relay", "mx_only"])
    parser.add_argument("--max-charge-usd", type=float, default=1.0, help="Combined PPE spend cap in USD.")
    parser.add_argument("--json", action="store_true", help="Print full JSON output.")
    args = parser.parse_args(argv)

    result = run_pipeline(
        boards=args.board or ["greenhouse:stripe", "ashby:openai"],
        keywords=args.keyword,
        updated_since_hours=args.updated_since_hours,
        max_jobs_per_board=args.max_jobs,
        remote_only=args.remote_only,
        smtp_mode=args.smtp_mode,
        max_charge_usd=args.max_charge_usd,
    )

    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 0

    print(
        f"Jobs matched: {result['jobsMatched']} | Domains: {result['domainsExtracted']} | "
        f"Verified deliverable emails: {result['verifiedDeliverableCount']}"
    )
    for rec in result["emails"]:
        if rec.get("email"):
            print(
                f"- {rec.get('email')} [{rec.get('verificationStatus')}] "
                f"(score={rec.get('confidenceScore')}, provider={rec.get('mailProvider')})"
            )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
