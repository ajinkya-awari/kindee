import { score } from "./scoring";
import type { Food, Nutrients } from "./types";

export const PRICE_CAP_PERCENT = 10;

export function eligible(original: Food, alternative: Food) {
  return original.id !== alternative.id &&
    original.family === alternative.family &&
    original.servingSize === alternative.servingSize &&
    original.serving === alternative.serving &&
    original.priceSatang > 0 &&
    alternative.priceSatang > 0 &&
    alternative.priceSatang * 100 <= original.priceSatang * (100 + PRICE_CAP_PERCENT) &&
    alternative.sodiumMg <= original.sodiumMg &&
    alternative.sugarG <= original.sugarG &&
    (alternative.sodiumMg < original.sodiumMg || alternative.sugarG < original.sugarG);
}

export function rankSwaps(original: Food, servings: number, daily: Nutrients, catalogue: Food[]) {
  const current = score(daily);
  return catalogue.filter((food) => eligible(original, food)).map((food) => {
    const projected = score({
      sodiumMg: daily.sodiumMg + (food.sodiumMg - original.sodiumMg) * servings,
      sugarG: daily.sugarG + (food.sugarG - original.sugarG) * servings,
    });
    return {
      food,
      original,
      servings,
      projected,
      gain: projected - current,
      percent: 100 * (food.priceSatang - original.priceSatang) / original.priceSatang,
      gainPerBaht: 100 * (projected - current) / (food.priceSatang * servings),
    };
  }).sort((a, b) => b.gainPerBaht - a.gainPerBaht || a.food.id.localeCompare(b.food.id));
}
