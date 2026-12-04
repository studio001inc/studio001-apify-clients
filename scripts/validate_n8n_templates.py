#!/usr/bin/env python3
"""Strict automated validator for all Studio 001 n8n workflow templates.

Validates every ``n8n/*.json`` workflow in this repository for:
1. Top-level workflow schema (``name``, ``nodes``, ``connections``).
2. Per-node required metadata (unique ``id`` & ``name``, non-empty ``type``,
   numeric ``typeVersion``, 2-element numeric ``position``, dict ``parameters``).
3. Sticky-note integrity (any sticky-like node MUST have
   ``type == "n8n-nodes-base.stickyNote"``, numeric ``width`` & ``height``,
   and non-empty ``content``) — catches missing-type regressions like #24147.
4. Connection graph integrity (zero broken source/target edges, valid input
   indices, zero disconnected operational nodes, valid Merge ``numberInputs``).
5. Apify Actor verification against ``studio001-apify-actors/actors_manifest.json``
   and each Actor's ``.actor/input_schema.json`` (slug exists, ``expectedPublic``
   is true, and every JSON body key exists in ``input_schema.json`` properties).
6. Secret hygiene (zero hardcoded Apify, OpenAI, Slack, GitHub, or Bearer tokens).
7. Canvas geometry hygiene (no overlapping sticky notes; no coincident nodes).
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_N8N_DIR = REPO_ROOT / "n8n"
DEFAULT_MANIFEST_PATH = REPO_ROOT.parent / "studio001-apify-actors" / "actors_manifest.json"

APIFY_URL_RE = re.compile(
    r"(?:api\.apify\.com/v2/acts/studio001~|studio001--)([a-z0-9-]+?)(?:/|\.apify\.actor)"
)

SECRET_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Apify API token", re.compile(r"apify_api_[A-Za-z0-9]{10,}")),
    ("OpenAI secret key", re.compile(r"\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}")),
    ("Slack token", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}")),
    ("GitHub PAT", re.compile(r"\b(?:ghp|github_pat)_[A-Za-z0-9_]{16,}")),
    (
        "Hardcoded Bearer token",
        re.compile(
            r"Bearer\s+(?!\{\{)(?!YOUR_)(?!<)[A-Za-z0-9._-]{24,}",
            re.IGNORECASE,
        ),
    ),
]


def load_actor_catalog(manifest_path: Path) -> dict[str, dict[str, Any]]:
    if not manifest_path.exists():
        raise FileNotFoundError(
            f"actors_manifest.json not found at {manifest_path}. "
            "Pass --manifest <path> to validate Actor slugs and input schemas."
        )
    data = json.loads(manifest_path.read_text(encoding="utf-8"))
    actors_root = manifest_path.parent / "actors"
    catalog: dict[str, dict[str, Any]] = {}
    for entry in data.get("actors", []):
        slug = entry["slug"]
        schema_path = actors_root / entry["dir"] / ".actor" / "input_schema.json"
        props: set[str] = set()
        required: set[str] = set()
        if schema_path.exists():
            schema = json.loads(schema_path.read_text(encoding="utf-8"))
            props = set(schema.get("properties", {}).keys())
            required = set(schema.get("required", []))
        catalog[slug] = {
            "rank": entry.get("rank"),
            "expectedPublic": bool(entry.get("expectedPublic")),
            "props": props,
            "required": required,
            "schemaPath": schema_path,
        }
    return catalog


def extract_json_body_keys(raw_body: Any) -> tuple[set[str], str | None]:
    """Extract top-level input keys from either static JSON or n8n JS expressions."""
    if isinstance(raw_body, dict):
        return set(raw_body.keys()), None
    if not isinstance(raw_body, str) or not raw_body.strip():
        return set(), None

    s = raw_body.strip()

    # Case 1: n8n expression `={{ JSON.stringify({ key1: ..., key2: ... }) }}`
    if s.startswith("={{") and "JSON.stringify" in s:
        m = re.search(r"JSON\.stringify\s*\(\s*\{(.*)\}\s*\)", s, re.S)
        if not m:
            # Dynamic passthrough like `={{ JSON.stringify($json) }}`
            return set(), None
        inner = m.group(1)
        # Parse top-level object literal keys respecting nested brackets/braces/strings
        keys: set[str] = set()
        depth_brace = 0
        depth_bracket = 0
        depth_paren = 0
        in_str: str | None = None
        escape = False
        token_start = 0
        i = 0
        while i < len(inner):
            ch = inner[i]
            if in_str:
                if escape:
                    escape = False
                elif ch == "\\":
                    escape = True
                elif ch == in_str:
                    in_str = None
            else:
                if ch in ('"', "'", "`"):
                    in_str = ch
                elif ch == "{":
                    depth_brace += 1
                elif ch == "}":
                    depth_brace -= 1
                elif ch == "[":
                    depth_bracket += 1
                elif ch == "]":
                    depth_bracket -= 1
                elif ch == "(":
                    depth_paren += 1
                elif ch == ")":
                    depth_paren -= 1
                elif ch == ":" and depth_brace == 0 and depth_bracket == 0 and depth_paren == 0:
                    prefix = inner[token_start:i].strip()
                    if "," in prefix:
                        prefix = prefix.rsplit(",", 1)[-1].strip()
                    key = prefix.strip().strip('"').strip("'")
                    if re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", key):
                        keys.add(key)
                    token_start = i + 1
                elif ch == "," and depth_brace == 0 and depth_bracket == 0 and depth_paren == 0:
                    token_start = i + 1
            i += 1
        return keys, None

    # Case 2: JSON body with optional leading `=` and inline `{{ ... }}` expressions
    body_text = s[1:].strip() if s.startswith("=") else s
    if body_text.startswith("{{") and body_text.endswith("}}"):
        return set(), None
    sanitized = re.sub(r"\{\{.*?\}\}", '"__EXPR__"', body_text, flags=re.S)
    try:
        parsed = json.loads(sanitized)
    except json.JSONDecodeError as exc:
        return set(), f"Failed to parse HTTP jsonBody: {exc}"
    if isinstance(parsed, dict):
        return set(parsed.keys()), None
    return set(), None


def rect_overlaps(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> bool:
    ax1, ay1, ax2, ay2 = a
    bx1, by1, bx2, by2 = b
    return ax1 < bx2 and ax2 > bx1 and ay1 < by2 and ay2 > by1


def validate_workflow(
    path: Path, catalog: dict[str, dict[str, Any]]
) -> tuple[list[str], dict[str, Any]]:
    errors: list[str] = []
    raw_text = path.read_text(encoding="utf-8")

    # 1. Secret scan on raw file text
    for label, pattern in SECRET_PATTERNS:
        for match in pattern.finditer(raw_text):
            errors.append(f"Hardcoded secret detected ({label}): {match.group(0)[:24]}...")

    # 2. Parse JSON & top-level fields
    try:
        wf = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        return [f"Invalid JSON: {exc}"], {}

    if not isinstance(wf, dict):
        return ["Top-level JSON must be an object"], {}

    if not isinstance(wf.get("name"), str) or not wf["name"].strip():
        errors.append("Missing or empty top-level 'name'")

    nodes = wf.get("nodes")
    if not isinstance(nodes, list) or not nodes:
        errors.append("Missing or empty top-level 'nodes' list")
        nodes = []

    connections = wf.get("connections")
    if not isinstance(connections, dict):
        errors.append("Missing or invalid top-level 'connections' dict")
        connections = {}

    seen_ids: set[str] = set()
    seen_names: set[str] = set()
    nodes_by_name: dict[str, dict[str, Any]] = {}
    sticky_rects: list[tuple[str, tuple[float, float, float, float]]] = []
    op_positions: list[tuple[str, float, float]] = []
    sticky_count = 0
    op_count = 0
    apify_calls = 0

    for idx, node in enumerate(nodes):
        if not isinstance(node, dict):
            errors.append(f"nodes[{idx}] is not an object")
            continue

        nid = node.get("id")
        nname = node.get("name")
        ntype = node.get("type")
        ntver = node.get("typeVersion")
        npos = node.get("position")
        nparams = node.get("parameters")
        label = f"node[{idx}] ({nname or nid or 'unnamed'})"

        if not isinstance(nid, str) or not nid.strip():
            errors.append(f"{label}: missing/empty 'id'")
        elif nid in seen_ids:
            errors.append(f"{label}: duplicate node id '{nid}'")
        else:
            seen_ids.add(nid)

        if not isinstance(nname, str) or not nname.strip():
            errors.append(f"{label}: missing/empty 'name'")
        elif nname in seen_names:
            errors.append(f"{label}: duplicate node name '{nname}'")
        else:
            seen_names.add(nname)
            nodes_by_name[nname] = node

        if not isinstance(ntype, str) or not ntype.strip():
            errors.append(f"{label}: missing or empty 'type'")

        if not isinstance(ntver, (int, float)) or isinstance(ntver, bool):
            errors.append(f"{label}: invalid 'typeVersion' ({ntver!r})")

        pos_valid = (
            isinstance(npos, list)
            and len(npos) == 2
            and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in npos)
        )
        if not pos_valid:
            errors.append(f"{label}: 'position' must be a 2-number array, got {npos!r}")

        if not isinstance(nparams, dict):
            errors.append(f"{label}: 'parameters' must be a dict")
            nparams = {}

        # Sticky-note detection (catches missing `type` on sticky notes too!)
        looks_sticky = (
            ntype == "n8n-nodes-base.stickyNote"
            or "sticky" in str(nid or "").lower()
            or "sticky" in str(ntype or "").lower()
            or (
                isinstance(nparams, dict)
                and "content" in nparams
                and "width" in nparams
                and "height" in nparams
            )
        )

        if looks_sticky:
            sticky_count += 1
            if ntype != "n8n-nodes-base.stickyNote":
                errors.append(
                    f"{label}: stickyNote must have type 'n8n-nodes-base.stickyNote', got {ntype!r}"
                )
            w = nparams.get("width")
            h = nparams.get("height")
            content = nparams.get("content")
            if not isinstance(w, (int, float)) or w <= 0:
                errors.append(f"{label}: stickyNote missing positive parameters.width")
            if not isinstance(h, (int, float)) or h <= 0:
                errors.append(f"{label}: stickyNote missing positive parameters.height")
            if not isinstance(content, str) or not content.strip():
                errors.append(f"{label}: stickyNote missing non-empty parameters.content")
            if pos_valid and isinstance(w, (int, float)) and isinstance(h, (int, float)):
                sticky_rects.append((str(nname), (npos[0], npos[1], npos[0] + w, npos[1] + h)))
        else:
            op_count += 1
            if pos_valid:
                op_positions.append((str(nname), float(npos[0]), float(npos[1])))

        # Apify HTTP Request verification
        if ntype == "n8n-nodes-base.httpRequest":
            url = str(nparams.get("url") or "")
            m = APIFY_URL_RE.search(url)
            if m:
                apify_calls += 1
                slug = m.group(1)
                actor_info = catalog.get(slug)
                if not actor_info:
                    errors.append(f"{label}: Apify slug '{slug}' not found in actors_manifest.json")
                else:
                    if not actor_info["expectedPublic"]:
                        errors.append(
                            f"{label}: Apify Actor '{slug}' is NOT expectedPublic in actors_manifest.json"
                        )
                    keys, parse_err = extract_json_body_keys(nparams.get("jsonBody"))
                    if parse_err:
                        errors.append(f"{label}: {parse_err}")
                    elif actor_info["props"]:
                        unknown = sorted(keys - actor_info["props"])
                        if unknown:
                            errors.append(
                                f"{label}: unknown input field(s) {unknown} for Actor '{slug}'"
                            )

        # Code node sanity check
        if ntype == "n8n-nodes-base.code":
            js_code = nparams.get("jsCode")
            if not isinstance(js_code, str) or not js_code.strip():
                errors.append(f"{label}: Code node missing non-empty parameters.jsCode")

    # 3. Connection graph validation
    edge_count = 0
    connected_nodes: set[str] = set()
    max_input_idx_by_target: dict[str, int] = {}

    for src_name, outputs in connections.items():
        if src_name not in nodes_by_name:
            errors.append(f"Connection source '{src_name}' does not exist in nodes")
            continue
        if not isinstance(outputs, dict):
            errors.append(f"Connections for '{src_name}' must be a dict")
            continue
        for channel, groups in outputs.items():
            if not isinstance(groups, list):
                errors.append(f"Connection channel '{src_name}.{channel}' must be a list")
                continue
            for out_idx, branch in enumerate(groups):
                if not isinstance(branch, list):
                    errors.append(
                        f"Connection branch '{src_name}.{channel}[{out_idx}]' must be a list"
                    )
                    continue
                for edge in branch:
                    if not isinstance(edge, dict):
                        errors.append(f"Invalid edge under '{src_name}.{channel}[{out_idx}]'")
                        continue
                    dst_name = edge.get("node")
                    dst_idx = edge.get("index", 0)
                    if dst_name not in nodes_by_name:
                        errors.append(
                            f"Broken edge: '{src_name}' -> missing target node '{dst_name}'"
                        )
                        continue
                    if not isinstance(dst_idx, int) or dst_idx < 0:
                        errors.append(
                            f"Invalid edge target index {dst_idx!r} on '{src_name}' -> '{dst_name}'"
                        )
                        continue
                    edge_count += 1
                    connected_nodes.add(src_name)
                    connected_nodes.add(dst_name)
                    max_input_idx_by_target[dst_name] = max(
                        max_input_idx_by_target.get(dst_name, 0), dst_idx
                    )

    # Check Merge numberInputs consistency
    for target_name, max_idx in max_input_idx_by_target.items():
        node = nodes_by_name[target_name]
        if node.get("type") == "n8n-nodes-base.merge" and max_idx >= 2:
            num_inputs = node.get("parameters", {}).get("numberInputs", 2)
            if not isinstance(num_inputs, int) or num_inputs <= max_idx:
                errors.append(
                    f"Merge node '{target_name}' receives input index {max_idx} "
                    f"but parameters.numberInputs is {num_inputs!r}"
                )

    # Check for orphan operational nodes (when workflow has >1 operational node)
    if op_count > 1:
        for name, node in nodes_by_name.items():
            if node.get("type") == "n8n-nodes-base.stickyNote":
                continue
            if name not in connected_nodes:
                errors.append(f"Orphan operational node with zero connections: '{name}'")

    # 4. Canvas overlap hygiene (sticky-sticky overlap and coincident operational nodes)
    for i in range(len(sticky_rects)):
        for j in range(i + 1, len(sticky_rects)):
            name_a, rect_a = sticky_rects[i]
            name_b, rect_b = sticky_rects[j]
            if rect_overlaps(rect_a, rect_b):
                errors.append(f"Overlapping stickyNotes: '{name_a}' and '{name_b}'")

    for i in range(len(op_positions)):
        for j in range(i + 1, len(op_positions)):
            na, xa, ya = op_positions[i]
            nb, xb, yb = op_positions[j]
            if abs(xa - xb) < 80 and abs(ya - yb) < 80:
                errors.append(
                    f"Overlapping operational nodes: '{na}' ({xa},{ya}) and '{nb}' ({xb},{yb})"
                )

    stats = {
        "file": path.name,
        "total_nodes": len(nodes),
        "operational_nodes": op_count,
        "sticky_notes": sticky_count,
        "connections": edge_count,
        "apify_actor_calls": apify_calls,
    }
    return errors, stats


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate all Studio 001 n8n workflow templates.")
    parser.add_argument("--n8n-dir", type=Path, default=DEFAULT_N8N_DIR)
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST_PATH)
    args = parser.parse_args()

    catalog = load_actor_catalog(args.manifest)
    files = sorted(args.n8n_dir.glob("*.json"))
    if not files:
        print(f"ERROR: No JSON templates found in {args.n8n_dir}", file=sys.stderr)
        return 1

    print(
        f"Validating {len(files)} n8n templates in {args.n8n_dir} "
        f"(catalog: {len(catalog)} Actors from {args.manifest.name})...\n"
    )

    failed = 0
    for wf_path in files:
        errors, stats = validate_workflow(wf_path, catalog)
        status = "PASS" if not errors else "FAIL"
        print(
            f"[{status}] {stats.get('file', wf_path.name):<56} "
            f"nodes={stats.get('total_nodes', 0):>2} "
            f"(op={stats.get('operational_nodes', 0):>2}, sticky={stats.get('sticky_notes', 0):>1}) "
            f"edges={stats.get('connections', 0):>2} "
            f"apify_calls={stats.get('apify_actor_calls', 0):>1}"
        )
        if errors:
            failed += 1
            for err in errors:
                print(f"       - {err}")

    print()
    if failed:
        print(f"FAILED: {failed}/{len(files)} templates have validation errors.")
        return 1
    print(f"ALL {len(files)}/{len(files)} n8n templates PASSED 100% of checks!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
