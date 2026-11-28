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
