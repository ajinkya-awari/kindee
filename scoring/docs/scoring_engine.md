# KinDee scoring engine (`kindee_scoring`)

Scores meals, days, weeks and months (0–100) against Thai RDI values.
Pure Python, no dependencies. The method is in [`scoring.md`](scoring.md).

## Where things live

```
kindee/
├── foods.csv, products.csv, thai_rdi.csv   shared data catalogue (repo root)
└── scoring/
    ├── kindee_scoring/
    │   ├── nutrients.py   nutrient lists, Thai RDI, tailored profiles (make_profile)
    │   ├── engine.py      the two scoring functions + score_nutrients()  <- core maths
    │   ├── catalog.py     load the CSVs (with data_status / source_notes), add up logged items
    │   ├── meal.py        score_meal(), compare_swap()
    │   └── period.py      score_day(), score_week(), score_month()
    ├── docs/
    │   ├── scoring.md         scoring spec
    │   └── scoring_engine.md  this file
    ├── examples/nok_day.py    user-story walkthrough
    ├── tests/test_scoring.py  every worked example from the spec, as tests
    └── pyproject.toml
```

The CSVs are found by searching upwards from the code (`find_data_dir()`), so the `scoring/` folder can be renamed or moved without breaking anything.

## Quick start (from the `scoring/` folder)

```bash
cd scoring
python examples/nok_day.py
pip install pytest && pytest
pip install -e .           # optional, to import kindee_scoring from anywhere in the repo
```

```python
from kindee_scoring import load_default_catalog, score_meal, compare_swap, score_day, score_week

cat = load_default_catalog()                          # reads the CSVs at the repo root

lunch = [(cat["TH001"], 1), (cat["TH005"], 1)]       # (item, servings)
r = score_meal(lunch)
r.score                       # 72.77
r.concerns()                  # ['dietary_fibre', 'sodium', 'total_sugar']
r.meta["estimated_items"]     # ['TH001', 'TH005'] -> show an "estimate" label
r.to_dict()                   # JSON-ready for the agent / frontend

swap = compare_swap(lunch, [(cat["TH001"], 1), (less_sweet_tea, 1)])
swap.delta                    # points gained

day = score_day([breakfast, lunch, dinner])           # list of meals
week = score_week([day1, day2, ...])                  # .score, .coverage, .concerns()
```

An item can also be a plain nutrient dict (e.g. a dish the agent estimated). It is reported as `"custom"` in `estimated_items`.

## Interface contract

Other parts of the repo (meal draft, agent, UI) should only depend on these:

| Function | Input | Output |
|---|---|---|
| `score_meal(entries, rdi=THAI_RDI)` | `[(FoodItem or dict, servings), ...]` | `ScoreResult` |
| `compare_swap(original, swapped, rdi)` | two entry lists for the same meal | `SwapResult` (`.delta`, `.point_changes`) |
| `score_day(meals, rdi)` | list of entry lists | `DayScore` (`.score`, `.complete`) |
| `score_week(days)` / `score_month(days, n)` | list of `DayScore` | `PeriodScore` (`.score`, `.coverage`, `.concerns()`) |
| `make_profile(overrides)` | e.g. `{"sodium": 1500}` | RDI dict to pass as `rdi=` |

Out of scope here: finding swap candidates, the 10% price cap and equivalent-serving matching. Those belong to the swap and catalogue logic, which calls `compare_swap()` to rank candidates.

## Open decisions

| Setting | Current value | Where |
|---|---|---|
| Minimum meals for a "completed" day | 2 | `period.MIN_MEALS_FOR_COMPLETE_DAY` |
| Floor for near-zero-calorie meals | 0.05 (= 100 kcal) | `meal.MIN_MEAL_PROPORTION` |
| Sodium RDI | 2,000 mg (older RDI says 2,400) | `thai_rdi.csv` |
| Low-calorie days score high (no energy check at day level) | not handled | `period.score_day` |

## Data notes

- Potassium is in the RDI but no food has a value, so it isn't scored.
- TH003 and TH004 have no energy value. It is estimated from macros (4/4/9 kcal per g), and `energy_estimated` is `True` for those items.
- All current values are "Illustrative sample" or "Estimate", so `is_estimate` is `True` for every item until verified label data replaces them.
