import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { NutritionFocus } from "../components/score-home";
import { foods, mealTotals } from "../lib/catalogue";
import { dailyNutrients } from "../lib/nutrition-focus";

const lunch = [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 0.5 }];

test("matched per-serving estimates scale by quantity and preserve the three canonical amounts", () => {
  const totals = dailyNutrients(lunch);
  expect(totals).toEqual({ sodium: 1140, total_sugar: 20, energy: 675, protein: 30, dietary_fibre: 2,
    carbohydrate: 91, total_fat: 24, saturated_fat: 6.5, cholesterol: 120, potassium: null, added_sugar: null, free_sugar: null });
  for (const food of foods) {
    const portion = [{ foodId: food.id, servings: 1.25 }];
    const canonical = mealTotals(portion);
    const detail = dailyNutrients(portion);
    expect(detail).toMatchObject({ sodium: canonical.sodiumMg, total_sugar: canonical.sugarG, energy: canonical.kcal });
    expect(detail.protein !== null).toBe(!["TH001-variant", "TH005-variant", "KR001", "KR001-less"].includes(food.id));
  }
});

test("mixed meals with missing estimates withhold the total; measured zero stays zero", () => {
  expect(dailyNutrients([{ foodId: "SP095", servings: 1 }]).protein).toBe(0);
  expect(dailyNutrients([...lunch, { foodId: "TH005-variant", servings: 1 }])).toMatchObject({ protein: null, energy: 853, added_sugar: null, free_sugar: null });
  expect(Object.values(dailyNutrients([])).every((value) => value === null)).toBe(true);
});

test("Home and Health's shared nutrition panel shows the original focus, full list, sources and distinct references", () => {
  const entry = { id: "meal", date: "2026-11-28", items: lunch };
  const html = renderToStaticMarkup(createElement(NutritionFocus, { entries: [entry, { ...entry, id: "sample", sample: true }, { ...entry, id: "grocery", mode: "grocery" }], day: entry.date, onReview() {} }));
  const [focus, expanded] = html.split("<details");
  expect(focus).toContain("Protein");
  expect(focus).toContain("30 g");
  expect(expanded).toContain("All nutrients");
  for (const name of ["Fibre", "Saturated fat", "Cholesterol", "Carbohydrates", "Potassium", "Added sugar", "Free sugar", "Unavailable", "65 g", "foods.csv TH001"]) expect(expanded).toContain(name);
  expect(focus).toContain("24 g");
  expect(expanded).toContain("300 mg");
});
