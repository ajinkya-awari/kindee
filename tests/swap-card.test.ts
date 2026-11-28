import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { bestSwapsPerItem, SwapCard } from "../components/swap-card";
import { useLanguage } from "../components/language";
import { dictionary, type Language } from "../lib/i18n";
import type { MealItem } from "../lib/types";

vi.mock("../components/language", () => ({ useLanguage: vi.fn() }));

function chips(language: Language, items: MealItem[]) {
  vi.mocked(useLanguage).mockReturnValue({ language, labels: dictionary[language] });
  const html = renderToStaticMarkup(createElement(SwapCard, { items }));
  return Array.from(html.matchAll(/<span class="chip">([^<]*)<\/span>/g), (match) => match[1]);
}

test.each([
  ["en", "+25 to your score", "−450 mg sodium"],
  ["th", "คะแนนของคุณ +25", "โซเดียม −450 มก."],
] as const)("the %s lunch shows the tea score gain and the rice dish's sodium reduction", (language, gain, sodium) => {
  const result = chips(language, [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }]);
  expect(result).toContain(gain);
  expect(result).toContain(sodium);
});

test.each([
  ["en", "−9 g sugar", "−6.67 mg sodium · −10 g sugar"],
  ["th", "น้ำตาล −9 กรัม", "โซเดียม −6.67 มก. · น้ำตาล −10 กรัม"],
] as const)("the %s chip lists only the nutrients reduced for the logged portion", (language, sugar, both) => {
  expect(chips(language, [{ foodId: "TH005", servings: 0.5 }])).toContain(sugar);
  expect(chips(language, [{ foodId: "SP094", servings: 1 / 3 }])).toContain(both);
});

test("a small sugar reduction still displays a nonzero amount", () => {
  expect(chips("en", [{ foodId: "TH005", servings: 0.0001 }])).toContain("−0.002 g sugar");
});

function headings(items: MealItem[], maxPriceSatang?: number) {
  vi.mocked(useLanguage).mockReturnValue({ language: "en", labels: dictionary.en });
  const html = renderToStaticMarkup(createElement(SwapCard, { items, maxPriceSatang }));
  return Array.from(html.matchAll(/<h3 class="swap-original">([^<]*)<\/h3>/g), (match) => match[1]);
}

const lunch: MealItem[] = [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }];

test("kra pao and Thai tea each get their own swap group", () => {
  expect(headings(lunch).toSorted()).toEqual(["Cha Thai", "Pad Kra Pao Gai"]);
  expect(Object.fromEntries(bestSwapsPerItem(lunch).map((swap) => [swap.original.id, swap.food.id])))
    .toEqual({ TH001: "TH001-variant", TH005: "TH005-variant" });
});

test("duplicate foods merge into one group with summed servings", () => {
  const items = [{ foodId: "TH005", servings: 1 }, { foodId: "TH005", servings: 1 }];
  expect(bestSwapsPerItem(items).map((swap) => [swap.original.id, swap.servings])).toEqual([["TH005", 2]]);
  expect(headings(items)).toEqual(["Cha Thai"]);
});

test("a per-item budget excludes swaps priced above it", () => {
  expect(bestSwapsPerItem(lunch, 6000).map((swap) => swap.food.id)).toEqual(["TH005-variant"]);
  expect(headings(lunch, 0)).toEqual([]);
});
