"""Pipeline: Scrape live ATS hiring boards (#9) -> collect the hiring companies' website contacts (#4).

#4 returns published role emails, official phones and social links. It does not check whether a mailbox exists and
bills once per company website with a contact.

Usage:
    export APIFY_TOKEN="your_apify_token"
    python ats_jobs_to_website_contacts.py --board greenhouse:stripe --board ashby:openai --updated-since-hours 168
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
CONTACTS_ACTOR = "studio001/b2b-email-finder-smtp-mx-verifier"
# Rows are written at the end of a run and the default timeout is 300 seconds, so keep runs short. There is no start fee.
WEBSITES_PER_RUN = 25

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

    batches = [domains[i : i + WEBSITES_PER_RUN] for i in range(0, len(domains), WEBSITES_PER_RUN)]
    contact_rows: list[dict[str, Any]] = []
    for batch in batches:
        contacts_run = client.actor(CONTACTS_ACTOR).call(
            run_input={"domainsToHarvest": batch, "maxTotalChargeUsd": max_charge_usd / 2.0 / len(batches)}
        )
        if not contacts_run or not contacts_run.default_dataset_id:
            raise RuntimeError(f"{CONTACTS_ACTOR} run failed or returned no defaultDatasetId.")
        contact_rows += client.dataset(contacts_run.default_dataset_id).list_items().items

    with_contact = [r for r in contact_rows if r.get("businessEmails") or r.get("phones") or r.get("socialLinks")]
    return {
        "jobsMatched": sum(1 for j in jobs if j.get("status") == "ok"),
        "domainsExtracted": domains,
        "companiesRead": len(contact_rows),
        "companiesWithContact": len(with_contact),
        "jobs": jobs,
        "contacts": contact_rows,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="ATS Jobs Direct -> Website Business Contacts pipeline.")
    parser.add_argument("--board", action="append", help="ATS board (e.g. greenhouse:stripe, lever:spotify, ashby:openai).")
    parser.add_argument("--keyword", action="append", help="Filter job keywords (repeatable).")
    parser.add_argument("--updated-since-hours", type=float, default=0, help="Incremental cron cutoff in hours.")
    parser.add_argument("--max-jobs", type=int, default=10, help="Max jobs per board.")
    parser.add_argument("--remote-only", action="store_true", help="Keep remote jobs only.")
    parser.add_argument("--max-charge-usd", type=float, default=1.0, help="Combined PPE spend cap in USD.")
    parser.add_argument("--json", action="store_true", help="Print full JSON output.")
    args = parser.parse_args(argv)

    result = run_pipeline(
        boards=args.board or ["greenhouse:stripe", "ashby:openai"],
        keywords=args.keyword,
        updated_since_hours=args.updated_since_hours,
        max_jobs_per_board=args.max_jobs,
        remote_only=args.remote_only,
        max_charge_usd=args.max_charge_usd,
    )

    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
        return 0

    print(
        f"Jobs matched: {result['jobsMatched']} | Domains: {result['domainsExtracted']} | "
        f"Companies with a contact: {result['companiesWithContact']}"
    )
    for row in result["contacts"]:
        emails = ", ".join(row.get("businessEmails") or []) or "no role email"
        phones = ", ".join(p["number"] for p in row.get("phones") or []) or "no phone"
        print(f"- {row.get('domain')} [{row.get('verificationStatus')}] {emails} | {phones} | {len(row.get('socialLinks') or [])} social links")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
