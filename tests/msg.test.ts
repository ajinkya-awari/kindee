import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { foods, foodById } from "../lib/catalogue";
import { interpretMeal, listFoods, scoreMeal, suggestSwaps } from "../lib/mcp-tools";
import { CatalogueBrowser } from "../components/catalogue-browser";
import { MealEntry } from "../components/meal-entry";
import { SwapCard } from "../components/swap-card";
import { useLanguage } from "../components/language";
import { dictionary } from "../lib/i18n";

vi.mock("../components/language", () => ({ useLanguage: vi.fn() }));

const noodle = { foodId: "SP002", servings: 1 };
test("the active catalogue preserves the teammate's five positive flags and unknown demo records", () => {
  expect(foods.filter((food) => food.msg_flag).map((food) => food.id)).toEqual(["SP001", "SP002", "SP003", "SP004", "SP005"]);
  expect(foodById.get("SP095")?.msg_flag).toBe(false);
  expect(foodById.get("KR001")?.msg_flag).toBeUndefined();
});

test("MCP carries ingredient evidence in search, drafts and swap portions while scores use nutrients", () => {
  expect(listFoods({ query: "MAMA Tom Yum Shrimp" }).foods[0]).toMatchObject({ msg_flag: true });
  expect(interpretMeal({ text: "MAMA Tom Yum Shrimp" }).items[0]).toMatchObject({ msg_flag: true });
  expect(scoreMeal({ items: [noodle] }).score).toBe(100);
  expect(suggestSwaps({ items: [noodle] }).swaps[0]).toMatchObject({
    original: { msg_flag: true }, alternative: { msg_flag: true }, projectedScore: 100,
  });
});

test.each([["en", "MSG listed"], ["th", "ระบุผงชูรส"]] as const)("shows the %s notice in catalogue, draft and swaps", (language, label) => {
  vi.mocked(useLanguage).mockReturnValue({ language, labels: dictionary[language] });
  expect(renderToStaticMarkup(createElement(CatalogueBrowser, { mode: "grocery", onReview() {} }))).toContain(label);
  const draft = (foodId: string) => renderToStaticMarkup(createElement(MealEntry, {
    review: { id: "draft", mode: "meal", match: { items: [{ foodId, servings: 1 }], ambiguous: [], unknown: [] } }, onConfirm() {},
  }));
  expect(draft("SP002")).toContain(label);
  expect(draft("SP095")).not.toContain(label);
  expect(renderToStaticMarkup(createElement(SwapCard, { items: [noodle] }))).toContain(label);
});
