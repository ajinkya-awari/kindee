import { expect, test } from "vitest";
import { readDiary, diaryStorageKey } from "../lib/diary";
import { createProfile, listProfiles, readProfile, saveProfile, switchProfile, toggleCondition, toggleOption } from "../lib/profiles";

const day = "2026-11-28";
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
const meal = (id: string) => JSON.stringify([{ id, date: day, items: [{ foodId: "TH005", servings: 1 }] }]);

test("None is mutually exclusive with health conditions and options", () => {
  expect(toggleCondition(["diabetes", "hypertension"], "none", true)).toEqual([]);
  expect(toggleCondition([], "diabetes", true)).toEqual(["diabetes"]);
  expect(toggleCondition(["diabetes"], "high_cholesterol", true)).toEqual(["diabetes", "high_cholesterol"]);
  expect(toggleCondition(["diabetes"], "diabetes", false)).toEqual([]);
  expect(toggleOption(["halal"], "none", true)).toEqual([]);
  expect(toggleOption([], "peanuts", true)).toEqual(["peanuts"]);
});

test("switching new → diabetes → new restores each profile's own diary without leakage, keeping the language", () => {
  const storage = browserStore();
  storage.setItem("kindee.lang", "th");
  storage.setItem("other.app", "keep");
  switchProfile(storage, "demo-new", day);
  storage.setItem(diaryStorageKey, meal("my-new-user-meal"));

  const mali = switchProfile(storage, "demo-diabetes", day);
  expect(mali).toMatchObject({ id: "demo-diabetes", name: "Mali (demo)", conditions: ["diabetes"], demo: "diabetes" });
  const maliDiary = readDiary(storage);
  expect(new Set(maliDiary.map((entry) => entry.date)).size).toBeGreaterThanOrEqual(28);
  expect(maliDiary.every((entry) => entry.sample && entry.demoProfile === "healthy")).toBe(true);
  expect(maliDiary.some((entry) => entry.id === "my-new-user-meal")).toBe(false);

  switchProfile(storage, "demo-new", day);
  expect(readProfile(storage)?.id).toBe("demo-new");
  expect(readDiary(storage).map((entry) => entry.id)).toEqual(["my-new-user-meal"]);

  switchProfile(storage, "demo-diabetes", day);
  expect(readDiary(storage)).toEqual(maliDiary);
  expect(storage.getItem("kindee.lang")).toBe("th");
  expect(storage.getItem("other.app")).toBe("keep");
});

test("a created profile keeps its diary and details after switching away and back", () => {
  const storage = browserStore();
  switchProfile(storage, "demo-diabetes", day);
  const created = createProfile(storage, {
    name: "Somchai", age: 45, conditions: ["hypertension"], dietaryPreferences: ["halal"], allergies: ["peanuts"], dailyBudgetThb: 200,
  }, "profile-test");
  expect(readDiary(storage)).toEqual([]);
  expect(readProfile(storage)).toEqual({ ...created, demo: undefined });
  storage.setItem(diaryStorageKey, meal("somchai-meal"));
  saveProfile(storage, { ...created, conditions: ["hypertension", "high_cholesterol"] });
  expect(listProfiles(storage).map((item) => item.id)).toEqual(["demo-new", "demo-diabetes", "profile-test"]);

  switchProfile(storage, "demo-new", day);
  expect(readDiary(storage)).toEqual([]);
  switchProfile(storage, "profile-test", day);
  expect(readDiary(storage).map((entry) => entry.id)).toEqual(["somchai-meal"]);
  expect(readProfile(storage)?.conditions).toEqual(["hypertension", "high_cholesterol"]);
  expect(readProfile(storage)?.dailyBudgetThb).toBe(200);
});
