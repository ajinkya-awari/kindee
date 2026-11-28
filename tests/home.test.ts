import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";
import PilotPage from "../app/pilot/page";

test("the landing dashboard links to all four views, a working meal log, and the pilot", () => {
  const html = renderToStaticMarkup(createElement(Home));
  for (const view of ["home", "food", "health", "rewards"]) expect(html).toContain(`href="#${view}"`);
  for (const text of ["A little better, one meal at a time", "Log a meal", "Nutrition focus", "Score history",
    "Daily Sodium", "ภาษาไทย", "Appearance"]) expect(html).toContain(text);
  expect(html).toContain('aria-current="page"');
  expect(html).toContain('href="/pilot?source=app"');
  expect(html).not.toContain('name="firstName"');
});

test("Food retains both entry modes, chat, catalogue and confirmed entries", async () => {
  const { FoodDiary } = await import("../components/food-diary");
  const html = renderToStaticMarkup(createElement(FoodDiary, {
    today: "2026-11-28", entries: [], onReview: () => {}, onPreview: () => {},
  }));
  for (const label of ["Your food diary", "Meals", "Groceries", "Chat with KinDee", "Send",
    "Browse catalogue", "Today’s entries"]) expect(html).toContain(label);
  for (const unavailable of ["Scan barcode", "Coming soon", "Dictate"]) expect(html).not.toContain(unavailable);
  expect(html.indexOf("Chat with KinDee")).toBeLessThan(html.indexOf("Browse catalogue"));
  expect(html.indexOf("Browse catalogue")).toBeLessThan(html.indexOf("Today’s entries"));
});

test("the health calendar exposes real daily scores and excludes groceries and samples", async () => {
  const { HealthCalendar } = await import("../components/health-calendar");
  const tea = { id: "lunch", date: "2026-11-28", items: [{ foodId: "TH005", servings: 1 }] };
  const html = renderToStaticMarkup(createElement(HealthCalendar, {
    day: tea.date, selected: tea.date, onSelect: () => {},
    entries: [tea, { ...tea, id: "shopping", mode: "grocery" }, { ...tea, id: "demo", sample: true }],
  }));
  expect(html).toContain("85/100");
  expect(html).toContain('aria-current="date"');
  expect(html.match(/85\/100/g)).toHaveLength(1);
  expect(html).toContain("Previous month");
  expect(html).toContain("Next month");
});

test("Home explains how to earn First swap and replaces that cue after a preview", async () => {
  const { LoggingProgress } = await import("../components/score-home");
  const meal = { id: "lunch", date: "2026-11-28", items: [{ foodId: "TH005", servings: 1 }] };
  const home = (earned: boolean) => renderToStaticMarkup(createElement(LoggingProgress, {
    today: meal.date, entries: [earned ? { ...meal, firstSwapPreview: true } : meal],
  }));
  expect(home(false)).toContain("1-day logging streak");
  expect(home(false)).toContain("Open a swap preview to earn the First swap badge.");
  expect(home(true)).toContain("First swap · Preview opened");
  expect(home(true)).not.toContain("Open a swap preview to earn");
});

test.each([
  [{ source: "app" }, "app"],
  [{}, "qr"],
  [{ source: "other" }, "qr"],
] as const)("pilot links pass the app or QR attribution to the standalone form", async (query, expected) => {
  const page = await PilotPage({ params: Promise.resolve({}), searchParams: Promise.resolve(query) });
  expect(page.props.children.props.source).toBe(expected);
  const html = renderToStaticMarkup(page);
  expect(html).toContain('name="firstName"');
  expect(html.match(/<header/g)).toHaveLength(1);
});
