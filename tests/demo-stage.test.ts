import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import Home from "../app/page";

test("normal visits expose both explicit demo controls without labelling a real diary as Mali", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toContain('href="/?demo=new"');
  expect(html).toContain('href="/?demo=diabetes"');
  expect(html).not.toContain("Mali · Demo data");
});

test("only a recognized request is consumed, retaining the view, other parameters and history state", async () => {
  const { consumeDemoURL } = await import("../lib/demo-stage");
  const install = vi.fn();
  const replace = vi.fn();
  expect(consumeDemoURL(new URL("https://example.test/?a=1&demo=healthy#food"), install, replace)).toBe(true);
  expect(install).toHaveBeenCalledWith("diabetes");
  expect(replace).toHaveBeenCalledWith("/?a=1#food");
  // The old link name stays an alias of the diabetes demo.
  expect(consumeDemoURL(new URL("https://example.test/?demo=diabetes"), install, replace)).toBe(true);
  expect(install).toHaveBeenLastCalledWith("diabetes");
  for (const query of ["?a=1", "?demo=bogus", "?demo="]) {
    expect(consumeDemoURL(new URL("https://example.test/" + query), install, replace)).toBe(false);
  }
  expect(install).toHaveBeenCalledTimes(2);
  expect(replace).toHaveBeenCalledTimes(2);
});

test("only Mali fixtures are projected as confirmed, and original sample markers remain intact", async () => {
  const { stageEntries } = await import("../lib/demo-stage");
  const { todaysIntake } = await import("../lib/diary-chat");
  const day = "2026-11-28";
  const base = { date: day, sample: true as const, items: [{ foodId: "TH005", servings: 1 }] };
  const records = [
    { ...base, id: "demo-healthy-2026-11-28-1", demoProfile: "healthy" as const },
    { ...base, id: "old-example" },
  ];
  expect(todaysIntake(stageEntries(records, null), day)).toBeNull();
  expect(todaysIntake(stageEntries(records, "new"), day)).toBeNull();
  expect(todaysIntake(stageEntries(records, "diabetes"), day)?.sugarG).toBe(30);
  expect(records.every((entry) => entry.sample)).toBe(true);
});
