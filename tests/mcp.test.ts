import { expect, test, vi } from "vitest";
import { interpretMeal, listFoods, scoreMeal, suggestSwaps } from "../lib/mcp-tools";
import type { Food } from "../lib/types";

// Extend only this suite's catalogue so the public demo prices stay intact.
vi.mock("../data/foods.json", async (importOriginal) => {
  const { default: catalogue } = await importOriginal<{ default: Food[] }>();
  const variant = catalogue.find((food) => food.id === "TH001-variant")!;
  const boundaryFoods = [6600, 6601, 6602, 6603].map((priceSatang) => ({
    ...variant, id: `test-${priceSatang}`, priceSatang,
  }));
  return { default: [...catalogue, ...boundaryFoods] };
});

const rice = { foodId: "TH001", servings: 1 };
const tea = { foodId: "TH005", servings: 1 };

test("interprets pad kra pao + thai tea as two catalogue servings", () => {
  expect(interpretMeal({ text: "pad kra pao + thai tea" })).toMatchObject({
    items: [rice, tea], unknown: [], ambiguous: [],
  });
});

test("reads Thai quantities", () => {
  expect(interpretMeal({ text: "กินผัดกะเพราไก่ 1 จานกับชาไทย 2 แก้ว" }).items)
    .toMatchObject([rice, { ...tea, servings: 2 }]);
});

test("returns unsupported phrases alongside the supported items", () => {
  expect(interpretMeal({ text: "thai tea and mystery dumplings" })).toMatchObject({
    items: [tea], unknown: ["mystery dumplings"],
  });
  expect(interpretMeal({ text: "mystery dumplings" }).items).toEqual([]);
});

test("scores only the supplied servings", () => {
  expect(scoreMeal({ items: [rice, tea] })).toEqual({
    sodiumMg: 1180, sugarG: 35, kcal: 800, sodiumPoints: 10, sugarPoints: 5, score: 75,
  });
  expect(scoreMeal({ items: [{ ...tea, servings: 0.25 }] }).sugarG).toBe(7.5);
});

test("previews an equal-portion swap exactly at the price cap", () => {
  const items = [{ ...rice, servings: 2 }];
  const { swaps } = suggestSwaps({ items });
  expect(swaps.find((swap) => swap.alternative.foodId === "test-6600")).toMatchObject({
    original: { foodId: "TH001", nameEn: "Pad Kra Pao Gai", nameTh: "ผัดกะเพราไก่", priceThb: 120 },
    alternative: { nameEn: "Pad Kra Pao Gai, less sauce", nameTh: "ผัดกะเพราไก่ซอสน้อย", priceThb: 132 },
    servings: 2, priceChangePercent: 10, sodiumChangeMg: -900, sugarChangeG: 0,
    projectedScore: 100, gain: 5,
  });
  expect(swaps.map((swap) => swap.alternative.foodId)).not.toContain("test-6601");
  expect(items).toEqual([{ foodId: "TH001", servings: 2 }]);
});

test.each(["ชาม", "Krapow", "pAd KrA pAo GaI", "ผัดกะเพราไก่"])(
  "searches catalogue names and aliases for %s", (query) => {
    const ids = listFoods({ query }).foods.map((food) => food.id);
    if (query === "ชาม") expect(ids).toEqual([]);
    else expect(ids).toContain("TH001");
  },
);

test("limits catalogue output to 30 and preserves the serving and source", () => {
  const { foods } = listFoods({});
  expect(foods).toHaveLength(30);
  expect(foods[0]).toMatchObject({ id: "TH001", serving: "1 plate", source: expect.any(String) });
});

test.each([scoreMeal, suggestSwaps])("rejects invalid meal inputs", (handler) => {
  expect(() => handler({ items: [{ foodId: "UNKNOWN", servings: 1 }] })).toThrow(/unknown foodId/i);
  expect(() => handler({ items: Array(21).fill(tea) })).toThrow();
  for (const servings of [0.24, 10.01, "1"]) {
    expect(() => handler({ items: [{ ...tea, servings }] })).toThrow();
  }
  expect(() => handler({ items: Array(20).fill({ ...tea, servings: 10 }) })).not.toThrow();
});

test("validates text length and interpreted serving limits", () => {
  expect(() => interpretMeal({ text: "a".repeat(501) })).toThrow();
  expect(() => interpretMeal({ text: "11 thai tea" })).toThrow();
  expect(() => interpretMeal({ text: Array(21).fill("thai tea").join("+") })).toThrow();
  expect(() => listFoods({ query: "a".repeat(501) })).toThrow();
});

test("invalid food IDs return catalogue guidance without echoing the submitted value", () => {
  const invalid = { items: [{ foodId: "example-private-note", servings: 1 }] };
  expect(() => scoreMeal(invalid)).toThrow(/list_foods/);
  expect(() => scoreMeal(invalid)).not.toThrow(/example-private-note/);
});
