"""Load foods.csv / products.csv into FoodItem objects and add up logged entries."""
from __future__ import annotations

import csv
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from .nutrients import LABEL_TO_KEY

_PART = re.compile(r"\s*(.+?)\s+([\d.]+)\s*([A-Za-z]+)\s*$")


@dataclass(frozen=True)
class FoodItem:
    id: str
    name: str
    thai_name: str
    category: str
    serving: str
    price_thb: float | None
    nutrition: dict[str, float]       # per serving, internal keys
    energy_estimated: bool = False    # True if energy was derived from macros
    data_status: str = ""             # provenance from the CSV, e.g. "Estimate", "Illustrative sample"
    source_notes: str = ""

    @property
    def is_estimate(self) -> bool:
        """True if any value is not from a verified label (show an "estimate" tag in the UI)."""
        return self.energy_estimated or self.data_status.strip().lower() != "verified"


# One logged entry = (item or raw nutrition dict, number of servings)
Entry = tuple["FoodItem | dict[str, float]", float]


def parse_nutrition(text: str) -> dict[str, float]:
    """'Sodium 1100 mg; Total Sugar 5 g; ...' -> {'sodium': 1100.0, 'total_sugar': 5.0, ...}"""
    out: dict[str, float] = {}
    for part in text.split(";"):
        m = _PART.match(part)
        if m and m.group(1).strip() in LABEL_TO_KEY:
            out[LABEL_TO_KEY[m.group(1).strip()]] = float(m.group(2))
    return out


def _estimate_energy(n: dict[str, float]) -> float:
    return 4 * n.get("protein", 0) + 4 * n.get("carbohydrate", 0) + 9 * n.get("total_fat", 0)


def load_catalog(*paths: str | Path) -> dict[str, FoodItem]:
    """Load one or more CSVs (foods.csv uses food_id, products.csv uses product_id)."""
    catalog: dict[str, FoodItem] = {}
    for path in paths:
        with open(path, encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                item_id = row.get("food_id") or row.get("product_id")
                nutrition = parse_nutrition(row["nutrition_per_serving"])
                estimated = "energy" not in nutrition
                if estimated:
                    nutrition["energy"] = _estimate_energy(nutrition)
                name = row.get("brand_english_name") or row.get("romanized_aliases_english", "")
                price = row.get("price_thb")
                catalog[item_id] = FoodItem(
                    id=item_id,
                    name=name.split(";")[0].strip(),
                    thai_name=row.get("thai_food_name") or row.get("thai_product_name", ""),
                    category=row.get("category", ""),
                    serving=row.get("standard_serving", ""),
                    price_thb=float(price) if price else None,
                    nutrition=nutrition,
                    energy_estimated=estimated,
                    data_status=row.get("data_status", ""),
                    source_notes=row.get("source_notes", ""),
                )
    return catalog


def find_data_dir(start: str | Path | None = None) -> Path:
    """Walk up from `start` (default: this package) to the folder holding foods.csv (the repo root)."""
    here = Path(start or __file__).resolve()
    for folder in [here, *here.parents]:
        if (folder / "foods.csv").exists():
            return folder
    raise FileNotFoundError("foods.csv not found in any parent folder")


def load_default_catalog() -> dict[str, FoodItem]:
    """Load foods.csv + products.csv from the repo root."""
    d = find_data_dir()
    return load_catalog(d / "foods.csv", d / "products.csv")


def sum_nutrients(entries: Iterable[Entry]) -> dict[str, float]:
    """Total nutrients across entries. Each entry is (FoodItem or nutrition dict, servings)."""
    total: dict[str, float] = {}
    for item, servings in entries:
        nutrition = item.nutrition if isinstance(item, FoodItem) else item
        for k, v in nutrition.items():
            total[k] = total.get(k, 0.0) + v * servings
    return total
