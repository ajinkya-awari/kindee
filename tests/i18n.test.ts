import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";
import { interpret } from "../lib/interpret";

test("the first render shows English labels and an accessible language switch", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toContain('lang="th"');
  expect(html).toContain('aria-current="page"');
  expect(html).toContain("Daily Sodium");
  expect(html).not.toContain("ร่วมทดลองใช้");
});

test("both dictionaries have exactly the same nonempty, single-language labels", async () => {
  const { dictionary } = await import("../lib/i18n");
  expect(Object.keys(dictionary.en).sort()).toEqual(Object.keys(dictionary.th).sort());
  for (const labels of Object.values(dictionary)) {
    expect(Object.keys(labels).length).toBeGreaterThan(0);
    for (const value of Object.values(labels)) {
      expect(value.trim()).not.toBe("");
      expect(value).not.toContain(" / ");
    }
  }
});

test("the browser language selects Thai for th-TH and English for en-GB", async () => {
  const { defaultLanguage } = await import("../lib/i18n");
  expect(defaultLanguage("th-TH")).toBe("th");
  expect(defaultLanguage("en-GB")).toBe("en");
});

test("a Thai tea order matches the less-sweet variant independently of UI language", () => {
  expect(interpret("ขอชาไทยหวานน้อยหนึ่งแก้ว")).toEqual({
    items: [{ foodId: "TH005-variant", servings: 1 }], ambiguous: [], unknown: [],
  });
});

test("Thai meal source notes preserve catalogue identifiers and the dated Karun price evidence", async () => {
  const { sourceNote } = await import("../lib/i18n");
  const { foods } = await import("../lib/catalogue");
  for (const food of foods) {
    expect(sourceNote(food, "en")).toBe(food.source);
    expect(sourceNote(food, "th")).toMatch(/[ก-๙]/);
  }
  expect(sourceNote(foods.find((food) => food.id === "TH005")!, "th")).toContain("foods.csv TH005");
  expect(sourceNote(foods.find((food) => food.id === "KR001")!, "th")).toContain("Sale Here");
});
