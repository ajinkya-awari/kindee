"""Nok's day from the user story: log meals, score them, test a swap, print JSON.

Run from the repo root:  python examples/nok_day.py
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))  # run without installing
from kindee_scoring import compare_swap, find_data_dir, load_catalog, score_day, score_meal

DATA = find_data_dir(__file__)  # CSVs live at the repo root
cat = load_catalog(DATA / "foods.csv", DATA / "products.csv")

breakfast = [(cat["SP049"], 1), (cat["SP099"], 1)]   # pork floss bun + canned latte
lunch = [(cat["TH001"], 1), (cat["TH005"], 1)]       # pad kra pao gai + Thai milk tea
dinner = [(cat["SP001"], 1)]                         # MAMA minced pork noodles

for name, meal in [("breakfast", breakfast), ("lunch", lunch), ("dinner", dinner)]:
    r = score_meal(meal)
    print(f"{name:9} {r.score:5.1f}/100  concerns: {', '.join(r.concerns()) or '-'}")

day = score_day([breakfast, lunch, dinner])
print(f"{'day':9} {day.score:5.1f}/100  concerns: {', '.join(day.result.concerns()) or '-'}")

# Swap 1: Thai milk tea at 50% sweetness (half the sugar)
half_sweet = dict(cat["TH005"].nutrition, total_sugar=15, energy=190)
swap = compare_swap(lunch, [(cat["TH001"], 1), (half_sweet, 1)])
print(f"\nswap tea -> 50% sweet: {swap.delta:+.1f} points")

# Swap 2: MAMA -> instant brown-rice jok
swap2 = compare_swap(dinner, [(cat["SP125"], 1)])
print(f"swap MAMA -> brown rice jok: {swap2.delta:+.1f} points")

print("\nJSON for the agent / frontend:")
print(json.dumps(score_meal(lunch).to_dict(), indent=2, ensure_ascii=False))
