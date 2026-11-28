import { expect, test } from "vitest";
import { eligible, rankSwaps } from "../lib/swaps";
import { foods } from "../lib/catalogue";
import type { Food } from "../lib/types";

const original = foods.find((food) => food.id === "TH001")!;
const alternative: Food = { ...original, id: "test", priceSatang: 6600, sodiumMg: 700 };

test("includes exactly 10% and rejects one satang above", () => {
  expect(eligible(original, alternative)).toBe(true);
  expect(eligible(original, { ...alternative, priceSatang: 6601 })).toBe(false);
});

test("requires equivalent servings, same family and no nutrient trade-off", () => {
  expect(eligible(original, { ...alternative, family: "other" })).toBe(false);
  expect(eligible(original, { ...alternative, servingSize: 200 })).toBe(false);
  expect(eligible(original, { ...alternative, sugarG: original.sugarG + 1 })).toBe(false);
});

test("projects score gain without changing the original totals", () => {
  const totals = { sodiumMg: 2600, sugarG: 36 };
  expect(rankSwaps(original, 1, totals, [alternative])[0]).toMatchObject({ gain: 10, percent: 10 });
  expect(totals.sodiumMg).toBe(2600);
});

test("four catalogue families offer an eligible same-serving swap", () => {
  const families = new Set(foods.filter((item) =>
    foods.some((other) => eligible(item, other))).map((item) => item.family));
  expect(families.size).toBeGreaterThanOrEqual(4);
});

test.each([["SP002", "SP001", 55], ["SP094", "SP095", 380]] as const)(
  "offers %s → %s at an equal price for the same %i g or ml serving",
  (originalId, alternativeId, size) => {
    const from = foods.find((food) => food.id === originalId)!;
    const to = foods.find((food) => food.id === alternativeId)!;
    expect(from.servingSize).toBe(size);
    expect(to.servingSize).toBe(size);
    expect(to.priceSatang).toBe(from.priceSatang);
    expect(rankSwaps(from, 1, from, foods).map((swap) => swap.food.id)).toContain(to.id);
  },
);

test("Karun less sugar previews 24 g less estimated sugar for the same ฿110", () => {
  const regular = foods.find((food) => food.id === "KR001");
  expect(regular).toMatchObject({ serving: "16 oz", priceSatang: 11000, sugarG: 40 });
  const [swap] = rankSwaps(regular!, 1, regular!, foods);
  expect(swap).toMatchObject({
    food: { id: "KR001-less", priceSatang: 11000, serving: "16 oz" }, percent: 0,
  });
  expect(regular!.sugarG - swap.food.sugarG).toBe(24);
});
