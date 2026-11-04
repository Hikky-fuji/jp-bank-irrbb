import json
import math
import re
from pathlib import Path
from urllib.parse import urlparse


DATA_PATH = Path(__file__).parents[1] / "docs/data/irrbb.json"
data = json.loads(DATA_PATH.read_text())
errors = []
ids = set()
expected_scenarios = ("up", "down", "steepener", "flattener", "short_up", "short_down")

if data.get("unit") != "JPY million":
    errors.append("top level: unit must be JPY million")
if data.get("scenarios") != list(expected_scenarios):
    errors.append("top level: scenarios must use the canonical six-scenario order")
periods = data.get("periods", [])
if not periods or len(periods) != len(set(periods)) or periods != sorted(periods):
    errors.append("top level: periods must be unique and chronological")
for period in periods:
    if not isinstance(period, str) or not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", period):
        errors.append(f"top level: invalid period {period!r}")

required_text = (
    "name", "name_en", "short", "short_en", "scope", "scope_en",
    "aggregation", "aggregation_en", "core_deposit", "core_deposit_en",
    "capital_label", "capital_label_en",
)

for bank in data["banks"]:
    bank_id = bank.get("id")
    if not bank_id or bank_id in ids:
        errors.append(f"{bank_id or '<missing>'}: duplicate or missing id")
    ids.add(bank_id)

    missing_text = [key for key in required_text if not bank.get(key)]
    if missing_text:
        errors.append(f"{bank_id}: missing text fields {', '.join(missing_text)}")
    if bank.get("group") not in {"mega", "regional"}:
        errors.append(f"{bank_id}: invalid group")
    if bank.get("capital_basis") not in {"tier1", "domestic"}:
        errors.append(f"{bank_id}: invalid capital basis")

    expected_threshold = 15 if bank.get("capital_basis") == "tier1" else 20
    if bank.get("outlier_threshold_pct") != expected_threshold:
        errors.append(f"{bank_id}: threshold must be {expected_threshold}%")

    source = bank.get("source", {})
    parsed_url = urlparse(source.get("url", ""))
    if parsed_url.scheme != "https" or not parsed_url.netloc:
        errors.append(f"{bank_id}: invalid source URL")
    if not source.get("doc") or not source.get("doc_en"):
        errors.append(f"{bank_id}: missing bilingual source title")
    if not isinstance(source.get("pdf_page"), int) or source["pdf_page"] <= 0:
        errors.append(f"{bank_id}: invalid PDF page")

    if set(bank.get("data", {})) != set(data["periods"]):
        errors.append(f"{bank_id}: periods do not match top-level periods")
        continue

    for period in data["periods"]:
        row = bank["data"][period]
        eve = row.get("eve", {})
        nii = row.get("nii", {})
        if set(eve) != set(expected_scenarios) | {"max"}:
            errors.append(f"{bank_id} {period}: invalid ΔEVE keys")
        if set(nii) != {"up", "down", "max"}:
            errors.append(f"{bank_id} {period}: invalid ΔNII keys")
        for label, values in (("ΔEVE", eve), ("ΔNII", nii)):
            for key, value in values.items():
                if value is not None and (isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value)):
                    errors.append(f"{bank_id} {period}: {label} {key} must be a finite number or null")
        disclosed_eve = [eve.get(key) for key in data["scenarios"] if eve.get(key) is not None]
        disclosed_nii = [nii.get(key) for key in ("up", "down") if nii.get(key) is not None]

        if not disclosed_eve:
            errors.append(f"{bank_id} {period}: no ΔEVE scenarios")
        elif max(disclosed_eve) != eve.get("max"):
            errors.append(f"{bank_id} {period}: ΔEVE max mismatch")
        if not disclosed_nii:
            errors.append(f"{bank_id} {period}: no ΔNII scenarios")
        elif max(disclosed_nii) != nii.get("max"):
            errors.append(f"{bank_id} {period}: ΔNII max mismatch")
        if not isinstance(row.get("capital"), (int, float)) or row["capital"] <= 0:
            errors.append(f"{bank_id} {period}: capital must be positive")
        elif isinstance(eve.get("max"), (int, float)):
            ratio = eve["max"] / row["capital"] * 100
            if not math.isfinite(ratio) or ratio < 0:
                errors.append(f"{bank_id} {period}: invalid ΔEVE/capital ratio")

if errors:
    raise SystemExit("\n".join(errors))

print(f"OK: {len(data['banks'])} banks x {len(data['periods'])} periods")
