import { foodById } from "./catalogue";
import type { DiaryEntry, MealDraft } from "./types";

const key = "kindee.diary.v1";
type DiaryStorage = Pick<Storage, "getItem" | "setItem">;
const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" });

export function bangkokDate(now = new Date()) {
  return dateFormat.format(now);
}

export function dateOffset(date: string, days: number) {
  const utc = new Date(date + "T00:00:00Z");
  utc.setUTCDate(utc.getUTCDate() + days);
  return utc.toISOString().slice(0, 10);
}

export function readDiary(storage: DiaryStorage): DiaryEntry[] {
  const serialized = storage.getItem(key);
  if (!serialized) return [];
  try {
    const entries = JSON.parse(serialized);
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

export function confirmDraft(storage: DiaryStorage, draft: MealDraft, now = new Date()) {
  const entries = readDiary(storage);
  if (!draft.id || !draft.items.length || draft.items.some(({ foodId, servings }) =>
    !foodById.has(foodId) || !Number.isFinite(servings) || servings <= 0)) {
    throw new Error("Choose a supported dish and enter a positive serving amount.");
  }
  if (entries.some((entry) => entry.id === draft.id)) return entries;
  const updated = [...entries, { ...draft, date: bangkokDate(now) }];
  storage.setItem(key, JSON.stringify(updated));
  return updated;
}
