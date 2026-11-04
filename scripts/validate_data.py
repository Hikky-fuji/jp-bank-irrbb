import json
from pathlib import Path
d=json.loads((Path(__file__).parents[1]/"docs/data/irrbb.json").read_text())
errors=[]
for b in d["banks"]:
    if b["outlier_threshold_pct"] != (15 if b["capital_basis"]=="tier1" else 20): errors.append(f"{b['id']}: threshold")
    for p in d["periods"]:
        r=b["data"][p]; vals=[r["eve"].get(k) for k in d["scenarios"]]; vals=[v for v in vals if v is not None]
        if max(vals)!=r["eve"]["max"]: errors.append(f"{b['id']} {p}: max")
        if r["capital"]<=0: errors.append(f"{b['id']} {p}: capital")
if errors: raise SystemExit("\n".join(errors))
print(f"OK: {len(d['banks'])} banks x {len(d['periods'])} periods")
