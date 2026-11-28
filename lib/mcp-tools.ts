import { z } from "zod";
import { foodById, foods, mealTotals } from "./catalogue";
import { interpret } from "./interpret";
import { scoreBreakdown } from "./scoring";
import { PRICE_CAP_PERCENT, rankSwaps } from "./swaps";
import type { Food } from "./types";

const text = z.string().max(500);
export const interpretInput = z.object({ text: text.trim().min(1) });
export const listInput = z.object({ query: text.optional() });

const mealItem = z.object({
  foodId: z.string().refine((id) => foodById.has(id), {
    error: (issue) => `Unknown foodId: ${issue.input}. Use list_foods to find a catalogue ID.`,
  }),
  servings: z.number().min(0.25).max(10),
});
const itemsSchema = z.array(mealItem).max(20);
export const mealInput = z.object({ items: itemsSchema.min(1) });

export function interpretMeal(input: unknown) {
  const { text } = interpretInput.parse(input);
  const draft = interpret(text);
  itemsSchema.parse(draft.items);
  return draft;
}

export function scoreMeal(input: unknown) {
  const { items } = mealInput.parse(input);
  const totals = mealTotals(items);
  return { ...totals, ...scoreBreakdown(totals) };
}

function pricedPortion(food: Food, servings: number) {
  return {
    foodId: food.id, nameTh: food.nameTh, nameEn: food.nameEn, serving: food.serving,
    priceThb: food.priceSatang * servings / 100, source: food.source,
  };
}

export function suggestSwaps(input: unknown) {
  const { items } = mealInput.parse(input);
  const totals = mealTotals(items);
  const swaps = items.flatMap(({ foodId, servings }, itemIndex) => {
    const original = foodById.get(foodId)!;
    return rankSwaps(original, servings, totals, foods).map(({ food, percent, projected, gain }) => ({
      itemIndex,
      original: pricedPortion(original, servings),
      alternative: pricedPortion(food, servings),
      servings,
      priceChangePercent: percent,
      sodiumChangeMg: (food.sodiumMg - original.sodiumMg) * servings,
      sugarChangeG: (food.sugarG - original.sugarG) * servings,
      kcalChange: (food.kcal - original.kcal) * servings,
      projectedScore: projected,
      gain,
    }));
  });
  return { priceCapPercent: PRICE_CAP_PERCENT, swaps };
}

export function listFoods(input: unknown) {
  const { query = "" } = listInput.parse(input);
  const needle = query.trim().normalize("NFKC").toLowerCase();
  const matches = foods.filter((food) => [food.nameTh, food.nameEn, ...food.aliases]
    .some((name) => name.normalize("NFKC").toLowerCase().includes(needle)));
  return { foods: matches.slice(0, 30) };
}
