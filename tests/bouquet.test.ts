import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";
import { ScoreCard } from "../components/score-home";

test("Home opens on an empty planter with a log link and no score meter", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toContain('class="thai-bouquet"');
  expect(html).toContain("Log a meal to grow your bouquet.");
  expect(html).not.toContain('role="meter"');
});

test("each 20 points blooms a Thai flower; unknown, zero and partial growth stay distinct", async () => {
  const { flowerGrowth } = await import("../components/thai-bouquet");
  for (const points of [0, 10, 20, 35, 50, 67, 75, 85, 100]) {
    const growth = flowerGrowth(points);
    expect(growth.filter((plant) => plant.bloom === 1)).toHaveLength(Math.floor(points / 20));
    expect(growth.filter((plant) => plant.stem > 0)).toHaveLength(Math.ceil(points / 20));
  }
  expect(flowerGrowth(67)[3]).toEqual({ id: "crown-flower", stem: .7, bloom: 0 });
  expect(flowerGrowth(35)[1].bloom).toBe(.5);
  expect(flowerGrowth(null)).toEqual(flowerGrowth(0));
});

test("only confirmed meal scores grow the bouquet, while Health retains the ring", () => {
  const day = "2026-11-28";
  const meal = { id: "meal", date: day, items: [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }] };
  const entries = [meal, { ...meal, id: "grocery", mode: "grocery" as const }, { ...meal, id: "sample", sample: true as const }];
  const widget = (home: boolean) => renderToStaticMarkup(createElement(ScoreCard, { entries, day, title: "Today", home }));
  expect(widget(true)).toContain('aria-valuenow="75"');
  expect(widget(true).match(/data-stage="bloom"/g)).toHaveLength(3);
  expect(widget(false)).toContain('class="score-ring"');
  expect(widget(false)).not.toContain("thai-bouquet");
});
