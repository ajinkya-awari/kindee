# Eat Thai, Eat Better — Nutritional Scoring Mechanism

One unified mechanism, four levels: **meal**, **day**, **week**, **month**.
Seven nutrients, two scoring functions, equal weighting.

Code: `kindee_scoring/`. Every worked example below is reproduced in `tests/test_scoring.py`.

## 1. Nutrients and Thai RDI reference values

| Nutrient | Daily RDI | Scoring type |
|---|---|---|
| Sodium | 2,000 mg | Limit |
| Total sugar | 65 g | Limit |
| Saturated fat | 20 g | Limit |
| Total fat | 65 g | Limit |
| Cholesterol | 300 mg | Limit |
| Protein | 50 g | Target |
| Dietary fibre | 25 g | Target |

| Parameter | Daily reference | Purpose |
|---|---|---|
| Energy | 2,000 kcal | Meal-specific benchmarks |
| Carbohydrates | 300 g | Information only |
| Potassium | 3,500 mg | Excluded (no food data) |

Each scored nutrient is worth up to 10 points (70 total), normalised to 100.

## 2. Scoring functions

**Limit** (sodium, total sugar, saturated fat, total fat, cholesterol)

```
points = max(0, 10 - 10 × max(0, intake / reference - 1))
```

| % of reference | 50 | 100 | 110 | 125 | 150 | 175 | ≥200 |
|---|---|---|---|---|---|---|---|
| Points | 10 | 10 | 9 | 7.5 | 5 | 2.5 | 0 |

**Target** (protein, dietary fibre)

```
points = min(10, 10 × intake / reference)
```

| % of reference | 0 | 25 | 50 | 75 | ≥100 |
|---|---|---|---|---|---|
| Points | 0 | 2.5 | 5 | 7.5 | 10 |

**Normalisation** (same for meals and days; only the reference changes)

```
score = (sum of seven nutrient points / 70) × 100
```

## 3. Meal score (`score_meal`)

1. Sum the meal's nutrients across all items × servings.
2. Meal proportion = meal kcal / 2,000 kcal.
3. Meal reference = daily RDI × meal proportion.
4. Apply the functions and normalise.

The same mechanism applies to breakfast, lunch, dinner and snacks. No predefined meal percentages.

**Example: TH001 Pad Kra Pao Gai + TH005 Thai milk tea (800 kcal, proportion 0.40)**

| Nutrient | Intake | Reference | Points |
|---|---|---|---|
| Sodium | 1,180 mg | 800 mg | 5.25 |
| Total sugar | 35 g | 26 g | 6.54 |
| Saturated fat | 9 g | 8 g | 8.75 |
| Total fat | 28 g | 26 g | 9.23 |
| Cholesterol | 130 mg | 120 mg | 9.17 |
| Protein | 32 g | 20 g | 10.00 |
| Dietary fibre | 2 g | 10 g | 2.00 |
| **Total** | | | **50.94 / 70 = 72.8 / 100** |

**Edge case:** a meal under 100 kcal (water, zero-sugar drinks) uses a minimum proportion of 0.05 (`MIN_MEAL_PROPORTION`), so the reference never reaches zero.

### Food swaps (`compare_swap`)

A swap is scored against the **original meal's references**, so a swap that cuts calories isn't judged against a smaller budget.

Example: Thai milk tea with 12 g sugar instead of 30 g → lunch goes from 72.8 to 77.7 (**+4.9**).

## 4. Daily score (`score_day`)

Sum every nutrient across all meals logged that day, then score the totals against the **full daily RDI**.
This is **not** an average of meal scores, so a lower-sodium dinner can offset a salty lunch.

Example day (1,900 kcal, sodium 2,600 mg): **58.69 / 70 = 83.8 / 100**.

A day is **completed** when at least 2 meals are logged (`MIN_MEALS_FOR_COMPLETE_DAY`, team decision).

## 5. Weekly score (`score_week`)

```
weekly score = sum of completed daily scores / number of completed days
```

Unlogged days are neither 0 nor 100; coverage is shown instead (e.g. `5/7 days`).
Average daily intake per nutrient and % of RDI are also returned. The agent uses these to point out patterns (e.g. "sodium 125% of RDI, fibre 60%").

Example: (78 + 85 + 72 + 90 + 65 + 80 + 88) / 7 = **79.7**.

## 6. Monthly score (`score_month`)

Same as weekly, but computed from **daily scores directly**, not by averaging weekly scores, because weeks can have different numbers of logged days.

Example: 4 weeks (79.7, 83, 86, 88, 7 days each) + 2 days at 90 → **84.6**.

## 7. Summary

| Level | Reference | Calculation | Used for |
|---|---|---|---|
| Meal | Energy-adjusted RDI | Seven nutrient scores | Food-swap recommendations |
| Day | Full Thai RDI | Seven nutrient scores on daily totals | Daily dashboard |
| Week | Daily scores | Mean of completed days | Weekly progress |
| Month | Daily scores | Mean of completed days | Long-term progress |

## 8. Tailored profiles

Profiles change the RDI, not the engine:

```python
from kindee_scoring import make_profile
low_sodium = make_profile({"sodium": 1500})
score_meal(lunch, rdi=low_sodium)
```
