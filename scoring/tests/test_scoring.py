"""Every worked example from docs/scoring.md, reproduced as a test."""
from pathlib import Path

import pytest

from kindee_scoring import (THAI_RDI, find_data_dir, compare_swap, limit_points, load_catalog, load_rdi,
                             make_profile, score_day, score_meal, score_month, score_nutrients,
                             score_week, target_points)
from kindee_scoring.period import DayScore

DATA = find_data_dir(__file__)  # CSVs live at the repo root
CAT = load_catalog(DATA / "foods.csv", DATA / "products.csv")


# --- scoring functions (spec tables, section 2) -----------------------------
@pytest.mark.parametrize("pct,pts", [(50, 10), (100, 10), (110, 9), (125, 7.5),
                                     (150, 5), (175, 2.5), (200, 0), (300, 0)])
def test_limit_table(pct, pts):
    assert limit_points(pct, 100) == pytest.approx(pts)


@pytest.mark.parametrize("pct,pts", [(0, 0), (25, 2.5), (50, 5), (75, 7.5), (100, 10), (180, 10)])
def test_target_table(pct, pts):
    assert target_points(pct, 100) == pytest.approx(pts)


# --- data loading ------------------------------------------------------------
def test_rdi_csv_matches_builtin():
    rdi = load_rdi(DATA / "thai_rdi.csv")
    for k in ("sodium", "total_sugar", "protein", "dietary_fibre", "energy"):
        assert rdi[k] == THAI_RDI[k]


def test_catalog_loads_all_items_and_flags_estimated_energy():
    assert len(CAT) == 126 + 160
    assert CAT["TH001"].nutrition["sodium"] == 1100
    assert CAT["TH003"].energy_estimated and CAT["TH003"].nutrition["energy"] > 0
    assert not CAT["TH001"].energy_estimated


# --- meal (spec section 3) ---------------------------------------------------
def test_lunch_example():
    r = score_meal([(CAT["TH001"], 1), (CAT["TH005"], 1)])
    assert r.meta["meal_proportion"] == pytest.approx(0.40)
    assert r.reference["sodium"] == pytest.approx(800)
    expected = {"sodium": 5.25, "total_sugar": 6.54, "saturated_fat": 8.75, "total_fat": 9.23,
                "cholesterol": 9.17, "protein": 10.0, "dietary_fibre": 2.0}
    for n, p in expected.items():
        assert r.points[n] == pytest.approx(p, abs=0.01), n
    assert r.total_points == pytest.approx(50.94, abs=0.01)
    assert r.score == pytest.approx(72.77, abs=0.01)
    assert r.concerns()[:3] == ["dietary_fibre", "sodium", "total_sugar"]


def test_swap_less_sweet_tea_keeps_original_benchmarks():
    less_sweet = dict(CAT["TH005"].nutrition, total_sugar=12)
    s = compare_swap([(CAT["TH001"], 1), (CAT["TH005"], 1)],
                     [(CAT["TH001"], 1), (less_sweet, 1)])
    assert s.swapped.reference == s.original.reference
    assert s.swapped.score == pytest.approx(77.71, abs=0.01)
    assert s.delta == pytest.approx(4.94, abs=0.01)   # spec shows +4.95 (rounded points)
    assert set(s.to_dict()["point_changes"]) == {"total_sugar"}


def test_zero_calorie_meal_does_not_crash():
    r = score_meal([(CAT["SP123"], 1)])  # drinking water, 0 kcal
    assert 0 <= r.score <= 100


# --- day (spec section 4) ----------------------------------------------------
BREAKFAST = {"energy": 450, "sodium": 450, "total_sugar": 20, "saturated_fat": 6,
             "total_fat": 15, "cholesterol": 60, "protein": 12, "dietary_fibre": 5}
DINNER = {"energy": 650, "sodium": 970, "total_sugar": 20, "saturated_fat": 9,
          "total_fat": 27, "cholesterol": 70, "protein": 21, "dietary_fibre": 8}


def test_day_example():
    d = score_day([[(BREAKFAST, 1)], [(CAT["TH001"], 1), (CAT["TH005"], 1)], [(DINNER, 1)]])
    assert d.result.intake["sodium"] == 2600 and d.result.intake["energy"] == 1900
    assert d.result.total_points == pytest.approx(58.69, abs=0.01)
    assert d.score == pytest.approx(83.84, abs=0.01)
    assert d.complete


def test_day_is_not_average_of_meals():
    meals = [[(BREAKFAST, 1)], [(CAT["TH001"], 1), (CAT["TH005"], 1)], [(DINNER, 1)]]
    meal_avg = sum(score_meal(m).score for m in meals) / 3
    assert score_day(meals).score != pytest.approx(meal_avg)


# --- week / month (spec sections 5-6) ---------------------------------------
def _fake_day(score, complete=True):
    r = score_nutrients({}, THAI_RDI)
    object.__setattr__(r, "score", score)
    return DayScore(None, r, 3 if complete else 1, complete)


def test_week_example():
    w = score_week([_fake_day(s) for s in (78, 85, 72, 90, 65, 80, 88)])
    assert w.score == pytest.approx(79.71, abs=0.01)
    assert w.coverage == "7/7 days"


def test_week_with_missed_days_averages_completed_only():
    w = score_week([_fake_day(s) for s in (70, 80, 90, 60, 100)] + [_fake_day(10, complete=False)])
    assert w.score == pytest.approx(80)
    assert w.coverage == "5/7 days"


def test_month_example_uses_daily_scores_not_weekly_averages():
    days = ([_fake_day(79.7)] * 7 + [_fake_day(83)] * 7 + [_fake_day(86)] * 7
            + [_fake_day(88)] * 7 + [_fake_day(90)] * 2)
    m = score_month(days, 30)
    assert m.score == pytest.approx(84.56, abs=0.01)
    assert m.coverage == "30/30 days"


def test_empty_week():
    assert score_week([]).score is None


# --- tailored profiles -------------------------------------------------------
def test_low_sodium_profile_scores_lower():
    lunch = [(CAT["TH001"], 1), (CAT["TH005"], 1)]
    assert score_meal(lunch, make_profile({"sodium": 1500})).score < score_meal(lunch).score


# --- provenance (AGENTS.md: label estimates, preserve data provenance) -------
def test_provenance_is_carried_through():
    assert CAT["TH001"].data_status == "Illustrative sample"
    assert CAT["TH006"].data_status == "Estimate" and CAT["TH006"].is_estimate
    assert "Hackathon brief" in CAT["TH001"].source_notes


def test_meal_flags_estimated_items():
    r = score_meal([(CAT["TH001"], 1), ({"energy": 100, "sodium": 50}, 1)])
    assert r.meta["estimated_items"] == ["TH001", "custom"]


def test_default_catalog_finds_root_csvs():
    from kindee_scoring import load_default_catalog
    assert "TH001" in load_default_catalog()
