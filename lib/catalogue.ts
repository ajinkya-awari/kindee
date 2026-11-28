import catalogue from "../data/foods.json";
import type { Food, MealItem } from "./types";

export const foods: Food[] = catalogue;
export const foodById = new Map(foods.map((food) => [food.id, food]));

export function mealTotals(items: MealItem[]) {
  return items.reduce((total, item) => {
    const food = foodById.get(item.foodId);
    if (food) {
      total.sodiumMg += food.sodiumMg * item.servings;
      total.sugarG += food.sugarG * item.servings;
      total.kcal += food.kcal * item.servings;
    }
    return total;
  }, { sodiumMg: 0, sugarG: 0, kcal: 0 });
}
