"""KinDee nutrition scoring engine (Eat Thai, Eat Better)."""
from .catalog import (FoodItem, find_data_dir, load_catalog, load_default_catalog,
                      parse_nutrition, sum_nutrients)
from .engine import ScoreResult, limit_points, score_nutrients, target_points
from .meal import SwapResult, compare_swap, meal_reference, score_meal
from .nutrients import (LIMIT_NUTRIENTS, SCORED_NUTRIENTS, TARGET_NUTRIENTS, THAI_RDI,
                        load_rdi, make_profile)
from .period import DayScore, PeriodScore, score_day, score_month, score_week

__all__ = [
    "FoodItem", "find_data_dir", "load_catalog", "load_default_catalog", "parse_nutrition", "sum_nutrients",
    "ScoreResult", "limit_points", "target_points", "score_nutrients",
    "SwapResult", "compare_swap", "meal_reference", "score_meal",
    "LIMIT_NUTRIENTS", "TARGET_NUTRIENTS", "SCORED_NUTRIENTS", "THAI_RDI",
    "load_rdi", "make_profile",
    "DayScore", "PeriodScore", "score_day", "score_week", "score_month",
]
__version__ = "0.1.0"
