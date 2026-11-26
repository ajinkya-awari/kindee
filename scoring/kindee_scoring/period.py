"""Daily, weekly and monthly scoring.

- Day: cumulative intake of all logged meals vs the full daily RDI
       (NOT an average of meal scores, so a light dinner can offset a salty lunch).
- Week / month: mean of COMPLETED daily scores. Unlogged days count as neither 0 nor 100;
  coverage is reported instead.
"""
from __future__ import annotations

import datetime as dt
from dataclasses import dataclass, field
from typing import Iterable, Sequence

from .catalog import Entry, sum_nutrients
from .engine import ScoreResult, score_nutrients
from .nutrients import SCORED_NUTRIENTS, THAI_RDI

# What counts as a "completed" day. The spec doesn't define it yet - team decision.
MIN_MEALS_FOR_COMPLETE_DAY = 2


@dataclass
class DayScore:
    date: dt.date | None
    result: ScoreResult
    meals_logged: int
    complete: bool

    @property
    def score(self) -> float:
        return self.result.score


def score_day(meals: Sequence[Iterable[Entry]], rdi: dict[str, float] = THAI_RDI,
              date: dt.date | None = None,
              min_meals: int = MIN_MEALS_FOR_COMPLETE_DAY) -> DayScore:
    """`meals` is a list of meals; each meal is a list of (item, servings) entries."""
    all_entries = [e for meal in meals for e in meal]
    intake = sum_nutrients(all_entries)
    result = score_nutrients(intake, rdi)
    result.meta.update({"level": "day", "energy_kcal": intake.get("energy", 0.0)})
    n_meals = sum(1 for m in meals if m)
    return DayScore(date, result, n_meals, complete=n_meals >= min_meals)


@dataclass
class PeriodScore:
    level: str                       # "week" | "month"
    score: float | None              # None if no completed days
    days_completed: int
    days_in_period: int
    daily_scores: list[float]
    avg_daily_intake: dict[str, float] = field(default_factory=dict)
    pct_of_rdi: dict[str, float] = field(default_factory=dict)

    @property
    def coverage(self) -> str:
        return f"{self.days_completed}/{self.days_in_period} days"

    def concerns(self, over: float = 110.0, under: float = 80.0) -> dict[str, list[str]]:
        """Long-term patterns for the agent: limits consistently over, targets consistently under."""
        from .nutrients import LIMIT_NUTRIENTS, TARGET_NUTRIENTS
        return {
            "over_limit": [n for n in LIMIT_NUTRIENTS if self.pct_of_rdi.get(n, 0) > over],
            "under_target": [n for n in TARGET_NUTRIENTS if self.pct_of_rdi.get(n, 0) < under],
        }

    def to_dict(self) -> dict:
        return {"level": self.level,
                "score": None if self.score is None else round(self.score, 2),
                "coverage": self.coverage,
                "daily_scores": [round(s, 2) for s in self.daily_scores],
                "pct_of_rdi": {k: round(v, 1) for k, v in self.pct_of_rdi.items()},
                "concerns": self.concerns()}


def score_period(days: Iterable[DayScore], days_in_period: int, level: str,
                 rdi: dict[str, float] = THAI_RDI) -> PeriodScore:
    completed = [d for d in days if d.complete]
    scores = [d.score for d in completed]
    if not completed:
        return PeriodScore(level, None, 0, days_in_period, [])
    avg = {n: sum(d.result.intake.get(n, 0.0) for d in completed) / len(completed)
           for n in SCORED_NUTRIENTS + ("energy",)}
    pct = {n: 100.0 * avg[n] / rdi[n] for n in SCORED_NUTRIENTS}
    return PeriodScore(level, sum(scores) / len(scores), len(completed), days_in_period,
                       scores, avg, pct)


def score_week(days: Iterable[DayScore], rdi: dict[str, float] = THAI_RDI) -> PeriodScore:
    return score_period(days, 7, "week", rdi)


def score_month(days: Iterable[DayScore], days_in_month: int,
                rdi: dict[str, float] = THAI_RDI) -> PeriodScore:
    """Computed from daily scores directly (not by averaging weekly scores)."""
    return score_period(days, days_in_month, "month", rdi)
