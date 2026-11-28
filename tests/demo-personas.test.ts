import { expect, test } from "vitest";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { dateOffset, readDiary } from "../lib/diary";
import { installDemoPersona, isHealthyDemoEntry, readDemoPersona } from "../lib/demo-personas";
import { gardenSummary, readGarden, readWater } from "../lib/pratik-wellness";
import { score } from "../lib/scoring";
import { hasFirstSwap, loggingStreak } from "../lib/streak";
import { rankSwaps } from "../lib/swaps";

function browserStore() {
  const records = new Map<string, string>();
  return {
    records,
    get length() { return records.size; },
    key: (i: number) => Array.from(records.keys())[i] ?? null,
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => { records.set(key, value); },
    removeItem: (key: string) => { records.delete(key); },
  };
}

test.each(["2026-11-28", "2028-03-01"])('diabetes demo materialises exactly 21 consecutive meal dates ending on %s', (day) => {
  const storage = browserStore();
  installDemoPersona(storage, "diabetes", day);
  const entries = readDiary(storage);
  expect(readDemoPersona(storage)).toBe("diabetes");
  expect(JSON.parse(storage.getItem("kindee.profile.v1")!)).toMatchObject({ id: "demo-diabetes", conditions: ["diabetes"], demo: "diabetes" });
  expect(entries.every(isHealthyDemoEntry)).toBe(true);
  expect(new Set(entries.map(e => e.id)).size).toBe(entries.length);
  expect(entries.every(e => e.items.every(item => foodById.has(item.foodId)))).toBe(true);
  expect(entries.every(e => e.date >= dateOffset(day, -29) && e.date <= day)).toBe(true);
  expect(loggingStreak(entries, day)).toBe(0);
  expect(hasFirstSwap(entries)).toBe(false);
  const demoView = entries.map(entry => ({ ...entry, sample: undefined }));
  expect(loggingStreak(demoView, day)).toBe(21);
  expect(hasFirstSwap(demoView)).toBe(true);
  const scores: number[] = [];
  let typicalWaterDays = 0;
  for (let offset = 0; offset < 30; offset++) {
    const date = dateOffset(day, -offset);
    const meals = entries.filter(e => e.date === date && e.mode !== "grocery");
    const drinks = readWater(storage, date);
    if (drinks.count >= 6 && drinks.count <= 8) typicalWaterDays++;
    expect(drinks.volume).toBe(drinks.count * drinks.size);
    if (offset === 21) expect(meals).toHaveLength(0);
    else {
      expect(meals.length).toBeGreaterThanOrEqual(2);
      expect(meals.length).toBeLessThanOrEqual(3);
      scores.push(score(mealTotals(meals.flatMap(meal => meal.items))));
    }
  }
  expect(typicalWaterDays).toBeGreaterThanOrEqual(24);
  expect(new Set(scores).size).toBeGreaterThanOrEqual(4);
  expect(scores.filter(n => n >= 80).length).toBeGreaterThanOrEqual(24);
  expect(gardenSummary(demoView, day, readGarden(storage)).earned).toContain("boat");
  expect(entries.flatMap(e => e.items.map(i => i.foodId))).toEqual(expect.arrayContaining(["TH001-variant", "TH005-variant"]));
  const todaysItems = entries.filter(e => e.date === day).flatMap(e => e.items);
  const todaysSwaps = todaysItems.flatMap(item => rankSwaps(foodById.get(item.foodId)!, item.servings, mealTotals(todaysItems), foods));
  expect(todaysSwaps.some(option => option.gain > 0)).toBe(true);
});

test("repeated installs are deterministic and new clears only KinDee data", () => {
  const storage = browserStore();
  storage.setItem("other.app", "keep");
  storage.setItem("kindee.legacy", "previous");
  installDemoPersona(storage, "diabetes", "2026-11-28");
  const once = new Map(storage.records);
  installDemoPersona(storage, "diabetes", "2026-11-28");
  expect(storage.records).toEqual(once);
  installDemoPersona(storage, "new", "2026-11-28");
  expect(readDiary(storage)).toEqual([]);
  expect(readWater(storage, "2026-11-28").count).toBe(0);
  expect([...storage.records.keys()].sort()).toEqual(["kindee.demo.profile", "kindee.profile.v1", "other.app"]);
  expect(storage.getItem("kindee.demo.profile")).toBe("new");
  expect(storage.getItem("other.app")).toBe("keep");
});

test("failed installation restores existing values including real diary data", () => {
  const storage = browserStore();
  storage.setItem("kindee.diary.v1", "existing meal data");
  storage.setItem("kindee.appearance.v1", "existing appearance");
  const before = new Map(storage.records);
  const write = storage.setItem;
  storage.setItem = (key, value) => {
    if (key === "kindee.water.v1.2026-11-23") throw new Error("quota");
    write(key, value);
  };
  expect(() => installDemoPersona(storage, "diabetes", "2026-11-28")).toThrow();
  expect(storage.records).toEqual(before);
});
