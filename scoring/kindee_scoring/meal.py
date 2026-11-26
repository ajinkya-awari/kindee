"""Meal-level scoring (energy-adjusted reference) and food-swap comparison."""
from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from .catalog import Entry, FoodItem, sum_nutrients
from .engine import ScoreResult, score_nutrients
from .nutrients import SCORED_NUTRIENTS, THAI_RDI

# Guard for near-zero-calorie meals (water, Coke Zero, black coffee): without a
# floor the meal reference would be ~0 and any sodium would score 0.
# 0.05 = the benchmark of a 100 kcal meal. Team decision - adjust if needed.
MIN_MEAL_PROPORTION = 0.05


def meal_proportion(meal_energy: float, rdi: dict[str, float] = THAI_RDI) -> float:
    return max(meal_energy / rdi["energy"], MIN_MEAL_PROPORTION)


def meal_reference(meal_energy: float, rdi: dict[str, float] = THAI_RDI) -> dict[str, float]:
    """Meal nutrient reference = daily RDI x (meal kcal / daily kcal)."""
    p = meal_proportion(meal_energy, rdi)
    return {n: rdi[n] * p for n in SCORED_NUTRIENTS}


def score_meal(entries: Iterable[Entry], rdi: dict[str, float] = THAI_RDI,
               reference: dict[str, float] | None = None) -> ScoreResult:
    """Score one meal. Pass `reference` to reuse another meal's benchmarks (used for swaps)."""
    entries = list(entries)
    intake = sum_nutrients(entries)
    energy = intake.get("energy", 0.0)
    ref = reference or meal_reference(energy, rdi)
    result = score_nutrients(intake, ref)
    result.meta.update({"level": "meal", "energy_kcal": energy,
                        "meal_proportion": round(meal_proportion(energy, rdi), 4),
                        "estimated_items": estimated_items(entries)})
    return result


def estimated_items(entries: Iterable[Entry]) -> list[str]:
    """IDs of items whose values are estimates; raw dicts (agent estimates) count as "custom"."""
    out = []
    for item, _ in entries:
        if not isinstance(item, FoodItem):
            out.append("custom")
        elif item.is_estimate:
            out.append(item.id)
    return out


@dataclass(frozen=True)
class SwapResult:
    original: ScoreResult
    swapped: ScoreResult
    delta: float                     # score points gained (+) or lost (-)
    point_changes: dict[str, float]  # per-nutrient change in points

    def to_dict(self) -> dict:
        return {"original_score": round(self.original.score, 2),
                "swapped_score": round(self.swapped.score, 2),
                "delta": round(self.delta, 2),
                "point_changes": {k: round(v, 2) for k, v in self.point_changes.items() if abs(v) > 1e-9}}


def compare_swap(original: Iterable[Entry], swapped: Iterable[Entry],
                 rdi: dict[str, float] = THAI_RDI) -> SwapResult:
    """Score a swap against the ORIGINAL meal's benchmarks, so cutting calories
    doesn't also shrink the budget the swap is judged against."""
    original = list(original)
    base = score_meal(original, rdi)
    new = score_meal(swapped, rdi, reference=base.reference)
    changes = {n: new.points[n] - base.points[n] for n in base.points}
    return SwapResult(base, new, new.score - base.score, changes)
