import { expect, test } from "vitest";
import { bangkokDate, confirmDraft, readDiary } from "../lib/diary";

test("repeated confirmations write one entry", () => {
  const records = new Map<string, string>();
  const storage = {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => { records.set(key, value); },
  };
  const draft = { id: "meal-1", items: [{ foodId: "TH001", servings: 1 }] };
  const now = new Date("2026-11-28T17:00:00Z");
  confirmDraft(storage, draft, now);
  confirmDraft(storage, draft, now);
  expect(readDiary(storage)).toEqual([{ ...draft, date: "2026-11-29" }]);
});

test("uses Bangkok midnight", () => {
  expect(bangkokDate(new Date("2026-11-28T16:59:59Z"))).toBe("2026-11-28");
  expect(bangkokDate(new Date("2026-11-28T17:00:00Z"))).toBe("2026-11-29");
});
