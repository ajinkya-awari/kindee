"""Build the bundled demo database from the supplied catalogue and Thai references."""
import csv
import json
import sys
from dataclasses import asdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "scoring"))
from kindee_scoring.catalog import load_default_catalog
from kindee_scoring.nutrients import LABEL_TO_KEY, load_rdi

catalogue = load_default_catalog()
items = []
for filename in ("foods.csv", "products.csv"):
    with (root / filename).open(encoding="utf-8-sig") as file:
        for row in csv.DictReader(file):
            key = row.get("food_id") or row["product_id"]
            item = asdict(catalogue[key])
            item["size"] = float(row["serving_weight_g_ml"])
            item["aliases"] = row.get("romanized_aliases_english", "")
            item["barcode"] = row.get("barcode", "")
            items.append(item)
(root / "src/catalogue.json").write_text(json.dumps({"items": items, "targets": load_rdi(root / "thai_rdi.csv")}, ensure_ascii=False), encoding="utf-8")

# Keep display labels in step with the reference source.
with (root / "thai_rdi.csv").open(encoding="utf-8-sig") as file:
    references = {LABEL_TO_KEY[row["nutrient"]]: {"kind": row["use_in_score"], "unit": row["unit"]}
                  for row in csv.DictReader(file)}
reference_kinds = {key: value["kind"] for key, value in references.items()}
reference_units = {key: value["unit"] for key, value in references.items()}
(root / "src/reference-kinds.js").write_text(
    "// Generated from thai_rdi.csv by scripts/catalogue.py.\n"
    + "export const referenceKinds = " + json.dumps(reference_kinds) + "\n"
    + "export const referenceUnits = " + json.dumps(reference_units) + "\n", encoding="utf-8")
