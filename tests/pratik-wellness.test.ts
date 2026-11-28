import { expect, test } from "vitest";
import { bangkokDate, dateOffset } from "../lib/diary";
import type { DiaryEntry } from "../lib/types";
import {
  changeWater, configureWater, gardenSummary, logDisplayedWater, readGarden, readWater,
  saveGardenAction, shareCardModel, toggleDecoration, waterGoalProgress,
} from "../lib/pratik-wellness";

function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
  };
}

const saturday = "2026-11-28";
const meal = (date: string, extra: Partial<DiaryEntry> = {}): DiaryEntry => ({
  id: date, date, items: [{ foodId: "TH005", servings: 1 }], ...extra,
});

test("water log persists each glass size, goal and undo across Bangkok midnight", () => {
  const storage = memoryStorage();
  const before = bangkokDate(new Date("2026-11-28T16:59:59Z"));
  const after = bangkokDate(new Date("2026-11-28T17:00:00Z"));
  changeWater(storage, before, 1);
  configureWater(storage, 400, 1800);
  changeWater(storage, before, 1);
  expect(readWater(storage, before)).toEqual({ count: 2, volume: 650, size: 400, goal: 1800 });
  changeWater(storage, after, -1);
  expect(readWater(storage, after).volume).toBe(0);
  changeWater(storage, before, -1);
  expect(readWater(storage, before).volume).toBe(250);
  expect(() => configureWater(storage, -10, null)).toThrow();
  expect(readWater(storage, before).size).toBe(400);
});

test("only real meals and actual review and preview events earn a daily heart", () => {
  const storage = memoryStorage();
  saveGardenAction(storage, saturday, "nutrition");
  saveGardenAction(storage, saturday, "nutrition");
  const examples = [meal(saturday, { sample: true, firstSwapPreview: true }), meal(saturday, { mode: "grocery" })];
  const garden = readGarden(storage);
  expect(gardenSummary(examples, saturday, garden).today).toEqual({ meal: false, nutrition: true, swap: false });
  expect(gardenSummary([...examples, meal(saturday)], saturday, garden).weekHearts).toBe(0);
  expect(gardenSummary([meal(saturday, { firstSwapPreview: true })], saturday, garden).weekHearts).toBe(1);
  saveGardenAction(storage, saturday, "swap");
  expect(gardenSummary([meal(saturday)], saturday, readGarden(storage)).weekHearts).toBe(1);
  expect(gardenSummary(examples, saturday, readGarden(storage)).today.swap).toBe(false);
});

test("weekly hearts run Monday to Sunday, unlock permanent decorations at 1, 3, 5 and 7, and allow unequipping", () => {
  const storage = memoryStorage();
  const days = Array.from({ length: 7 }, (_, i) => dateOffset("2026-11-23", i));
  const entries = days.map((date) => meal(date));
  for (const date of days) {
    saveGardenAction(storage, date, "nutrition");
    saveGardenAction(storage, date, "swap");
  }
  const friday = gardenSummary(entries, days[4], readGarden(storage));
  expect(friday.week.map((item) => item.day)).toEqual(days);
  expect(friday.earned).toEqual(["lotus", "crown", "boat"]);
  const nextWeek = gardenSummary(entries, "2026-11-30", readGarden(storage));
  expect(nextWeek.weekHearts).toBe(0);
  expect(nextWeek.earned).toEqual(["lotus", "crown", "boat", "bloom"]);
  toggleDecoration(storage, "crown");
  expect(readGarden(storage).hidden).toEqual(["crown"]);
});

test("share PNG is Instagram-sized with a public landing URL and an opt-in provisional score", () => {
  const story = shareCardModel(75, saturday, "story", false);
  expect(story).toEqual({ width: 1080, height: 1920, score: null, bouquet: null, url: "https://kindee-gamma.vercel.app", day: saturday });
  expect(shareCardModel(75, saturday, "feed", true)).toMatchObject({ height: 1350, score: 75 });
  expect(shareCardModel(null, saturday, "feed", true).score).toBeNull();
});


test("a Home click after Bangkok midnight logs on the new day while a historical Health click preserves the selected date", () => {
  const storage = memoryStorage();
  const afterMidnight = new Date("2026-11-28T17:00:00.001Z");
  logDisplayedWater(storage, saturday, 1, true, afterMidnight);
  expect(readWater(storage, "2026-11-29").volume).toBe(250);
  expect(readWater(storage, saturday).volume).toBe(0);
  logDisplayedWater(storage, saturday, 1, false, afterMidnight);
  expect(readWater(storage, saturday).volume).toBe(0);
  expect(readWater(storage, "2026-11-29").volume).toBe(250);
});


test("bouquet and numerical score have independent selections, including an empty vase without a recorded score", () => {
  expect(shareCardModel(75, saturday, "story", false, true)).toMatchObject({ score: null, bouquet: { value: 75 } });
  expect(shareCardModel(75, saturday, "feed", true, false)).toMatchObject({ score: 75, bouquet: null });
  expect(shareCardModel(null, saturday, "story", false, true)).toMatchObject({ score: null, bouquet: { value: null } });
});

test("hydration bar caps its fill while stating the actual percentage above a personal goal", () => {
  expect(waterGoalProgress(500, null)).toBeNull();
  expect(waterGoalProgress(250, 750)).toEqual({ fraction: 1/3, percent: 33, now: 250 });
  expect(waterGoalProgress(1000, 750)).toEqual({ fraction: 1, percent: 133, now: 750 });
});
