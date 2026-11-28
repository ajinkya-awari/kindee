import { expect, test } from "vitest";
import { diaryStorageKey, readDiary, removeEntryItem } from "../lib/diary";

function memoryStorage(initial: unknown) {
  const data = new Map<string, string>([[diaryStorageKey, JSON.stringify(initial)]]);
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => { data.set(key, value); } };
}

const today = "2026-11-28";

test("removing one of two identical items leaves the other", () => {
  const storage = memoryStorage([
    { id: "a", date: today, items: [{ foodId: "TH005", servings: 1 }, { foodId: "TH005", servings: 1 }] },
    { id: "b", date: today, items: [{ foodId: "TH005", servings: 1 }] },
  ]);
  const updated = removeEntryItem(storage, "a", 1);
  expect(updated.map((entry) => [entry.id, entry.items.length])).toEqual([["a", 1], ["b", 1]]);
  expect(readDiary(storage)).toEqual(updated);
});

test("removing the last item removes the entry and persists the JSON", () => {
  const storage = memoryStorage([
    { id: "a", date: today, items: [{ foodId: "TH001", servings: 1 }] },
    { id: "b", date: today, items: [{ foodId: "TH005", servings: 2 }] },
  ]);
  const updated = removeEntryItem(storage, "a", 0);
  expect(updated.map((entry) => entry.id)).toEqual(["b"]);
  expect(JSON.parse(storage.getItem(diaryStorageKey)!)).toEqual([{ id: "b", date: today, items: [{ foodId: "TH005", servings: 2 }] }]);
});

test("sample entries and unknown ids are left untouched", () => {
  const records = [{ id: "s", date: today, sample: true, items: [{ foodId: "TH001", servings: 1 }] }];
  const storage = memoryStorage(records);
  expect(removeEntryItem(storage, "s", 0)).toHaveLength(1);
  expect(removeEntryItem(storage, "missing", 0)).toHaveLength(1);
  expect(JSON.parse(storage.getItem(diaryStorageKey)!)).toEqual(records);
});
