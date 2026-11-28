import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../app/page";

test("the diary opens on the reference chat layout with real navigation and confirm-only entry points", () => {
  const html = renderToStaticMarkup(createElement(Home));
  for (const label of ["Your food diary", "Wellness score", "Meals", "Groceries", "Chat with KinDee",
    "Dictate", "Scan barcode", "Coming soon", "Send", "Browse catalogue", "Today’s entries",
    "Add meal", "Swaps", "Ask", "Join the KinDee pilot"]) expect(html).toContain(label);
  expect(html.indexOf("Your food diary")).toBeLessThan(html.indexOf("Chat with KinDee"));
  expect(html.indexOf("Chat with KinDee")).toBeLessThan(html.indexOf("Browse catalogue"));
  expect(html.indexOf("Browse catalogue")).toBeLessThan(html.indexOf("Today’s entries"));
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
