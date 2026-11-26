"""Unified scoring engine: two functions, seven equally weighted nutrients.

    limit  : max(0, 10 - 10 * max(0, intake/reference - 1))
    target : min(10, 10 * intake/reference)
    score  : sum of the seven nutrient points / 70 * 100

The same engine is used for meals and days; only the reference changes.
"""
from __future__ import annotations

from dataclasses import dataclass, field

from .nutrients import LIMIT_NUTRIENTS, SCORED_NUTRIENTS, TARGET_NUTRIENTS

MAX_POINTS_PER_NUTRIENT = 10.0
MAX_TOTAL_POINTS = MAX_POINTS_PER_NUTRIENT * len(SCORED_NUTRIENTS)  # 70


def limit_points(intake: float, reference: float) -> float:
    """Full points up to the reference; lose 1 point per 10% over; 0 at 200%."""
    if reference <= 0:
        raise ValueError("reference must be > 0")
    return max(0.0, 10.0 - 10.0 * max(0.0, intake / reference - 1.0))


def target_points(intake: float, reference: float) -> float:
    """Points rise in proportion to intake, capped at 10 when the reference is met."""
    if reference <= 0:
        raise ValueError("reference must be > 0")
    return min(10.0, 10.0 * max(0.0, intake) / reference)


@dataclass(frozen=True)
class ScoreResult:
    score: float                      # 0-100
    points: dict[str, float]          # nutrient -> 0-10
    intake: dict[str, float]
    reference: dict[str, float]
    meta: dict = field(default_factory=dict)

    @property
    def total_points(self) -> float:  # 0-70
        return sum(self.points.values())

    def pct_of_reference(self) -> dict[str, float]:
        return {n: 100.0 * self.intake.get(n, 0.0) / self.reference[n] for n in self.points}

    def concerns(self, below: float = 7.5) -> list[str]:
        """Nutrients losing the most points, worst first (what the agent should talk about)."""
        weak = [n for n, p in self.points.items() if p < below]
        return sorted(weak, key=lambda n: self.points[n])

    def to_dict(self) -> dict:
        return {
            "score": round(self.score, 2),
            "total_points": round(self.total_points, 2),
            "points": {n: round(p, 2) for n, p in self.points.items()},
            "intake": self.intake,
            "reference": {n: round(v, 2) for n, v in self.reference.items()},
            "concerns": self.concerns(),
            **self.meta,
        }


def score_nutrients(intake: dict[str, float], reference: dict[str, float]) -> ScoreResult:
    """Score an intake dict against a reference dict (meal-adjusted or full daily RDI)."""
    points: dict[str, float] = {}
    for n in LIMIT_NUTRIENTS:
        points[n] = limit_points(intake.get(n, 0.0), reference[n])
    for n in TARGET_NUTRIENTS:
        points[n] = target_points(intake.get(n, 0.0), reference[n])
    score = sum(points.values()) / MAX_TOTAL_POINTS * 100.0
    ref = {n: reference[n] for n in SCORED_NUTRIENTS}
    return ScoreResult(score=score, points=points, intake=dict(intake), reference=ref)
