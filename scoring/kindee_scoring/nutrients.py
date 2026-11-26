"""Nutrient definitions and RDI (reference) profiles.

A "profile" is just a dict of nutrient key -> daily reference value.
Tailored profiles (hypertension, diabetes, ...) are created by overriding
values on the default Thai RDI, so the scoring engine never changes.
"""
from __future__ import annotations

import csv
from pathlib import Path

# Scored nutrients, split by scoring function (see engine.py)
LIMIT_NUTRIENTS = ("sodium", "total_sugar", "saturated_fat", "total_fat", "cholesterol")
TARGET_NUTRIENTS = ("protein", "dietary_fibre")
SCORED_NUTRIENTS = LIMIT_NUTRIENTS + TARGET_NUTRIENTS

# Not scored: energy sets meal benchmarks, the rest are informational only
INFO_NUTRIENTS = ("energy", "carbohydrate", "potassium")

UNITS = {
    "sodium": "mg", "total_sugar": "g", "saturated_fat": "g", "total_fat": "g",
    "cholesterol": "mg", "protein": "g", "dietary_fibre": "g",
    "energy": "kcal", "carbohydrate": "g", "potassium": "mg",
}

# Label names used in the CSV files -> internal keys
LABEL_TO_KEY = {
    "Energy": "energy",
    "Sodium": "sodium",
    "Total Sugar": "total_sugar",
    "Saturated Fat": "saturated_fat",
    "Total Fat": "total_fat",
    "Cholesterol": "cholesterol",
    "Protein": "protein",
    "Dietary Fibre": "dietary_fibre",
    "Total Carbohydrate": "carbohydrate",
    "Potassium": "potassium",
}

# Thai RDI for adults and children 6+ (Thai FDA). Used when no CSV is loaded.
THAI_RDI: dict[str, float] = {
    "energy": 2000, "total_fat": 65, "saturated_fat": 20, "cholesterol": 300,
    "protein": 50, "carbohydrate": 300, "dietary_fibre": 25, "sodium": 2000,
    "total_sugar": 65, "potassium": 3500,
}


def load_rdi(path: str | Path) -> dict[str, float]:
    """Load an RDI profile from a CSV with columns `nutrient,thai_rdi_adults_6`."""
    rdi: dict[str, float] = {}
    with open(path, encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            key = LABEL_TO_KEY.get(row["nutrient"].strip())
            if key:
                rdi[key] = float(row["thai_rdi_adults_6"])
    missing = [n for n in SCORED_NUTRIENTS + ("energy",) if n not in rdi]
    if missing:
        raise ValueError(f"RDI file is missing: {missing}")
    return rdi


def make_profile(overrides: dict[str, float], base: dict[str, float] | None = None) -> dict[str, float]:
    """Return a tailored profile, e.g. make_profile({"sodium": 1500}) for a low-sodium user."""
    unknown = set(overrides) - set(UNITS)
    if unknown:
        raise KeyError(f"Unknown nutrient(s): {sorted(unknown)}")
    return {**(base or THAI_RDI), **overrides}
