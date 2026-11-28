import * as z from "zod/mini";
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

const mealItems = z.array(z.object({
  foodId: z.string().check(z.refine((id) => foodById.has(id))),
  servings: z.number().check(z.positive()),
})).check(z.minLength(1));

const diaryEntry = z.object({
  id: z.string().check(z.minLength(1)),
  date: z.iso.date(),
  items: mealItems,
  sample: z.optional(z.literal(true)),
  mode: z.optional(z.literal("grocery")),
});

export function readDiary(storage: DiaryStorage): DiaryEntry[] {
  const serialized = storage.getItem(key);
  if (!serialized) return [];
  try {
    const entries: unknown = JSON.parse(serialized);
    if (!Array.isArray(entries)) return [];
    return entries.flatMap((entry: unknown) => {
      const parsed = diaryEntry.safeParse(entry);
      return parsed.success ? [parsed.data] : [];
    });
  } catch {
    return [];
  }
}

export function consumedEntries(entries: DiaryEntry[]) {
  return entries.filter((entry) => entry.mode !== "grocery");
}

export function confirmDraft(storage: DiaryStorage, draft: MealDraft, now = new Date()) {
  const entries = readDiary(storage);
  if (!draft.id || !mealItems.safeParse(draft.items).success) {
    throw new Error("Choose a supported dish and enter a positive serving amount.");
  }
  if (entries.some((entry) => entry.id === draft.id)) return entries;
  const updated = [...entries, { ...draft, date: bangkokDate(now) }];
  storage.setItem(key, JSON.stringify(updated));
  return updated;
}
