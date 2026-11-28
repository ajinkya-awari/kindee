import * as z from "zod/mini";
import { foodById } from "./catalogue";
import type { DiaryEntry, MealDraft, MealItem } from "./types";

export const diaryStorageKey = "kindee.diary.v1";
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
  demoProfile: z.catch(z.optional(z.literal("healthy")), undefined),
  mode: z.optional(z.literal("grocery")),
  firstSwapPreview: z.catch(z.optional(z.literal(true)), undefined),
});

function storedRecords(storage: DiaryStorage): unknown[] {
  const serialized = storage.getItem(diaryStorageKey);
  if (!serialized) return [];
  try {
    const entries: unknown = JSON.parse(serialized);
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

function parseEntry(record: unknown) {
  return diaryEntry.safeParse(record).data;
}

export function readDiary(storage: DiaryStorage): DiaryEntry[] {
  return storedRecords(storage).map(parseEntry).filter((entry) => entry !== undefined);
}

export function recordSwapPreview(storage: DiaryStorage, entryId: string, source: MealItem, today: string) {
  const records = storedRecords(storage);
  const parsed = records.map(parseEntry);
  const entries = parsed.filter((entry) => entry !== undefined);
  if (entries.some((entry) => !entry.sample && entry.mode !== "grocery" && entry.firstSwapPreview)) return entries;

  const index = parsed.findIndex((entry) => entry && !entry.sample && entry.mode !== "grocery" && entry.id === entryId
    && entry.date === today && entry.items.some((item) => item.foodId === source.foodId && item.servings === source.servings));
  const original = records[index];
  if (!original || typeof original !== "object") return entries;

  // Patch the original record so unrelated records and unrecognized fields survive a preview.
  Object.assign(original, { firstSwapPreview: true });
  storage.setItem(diaryStorageKey, JSON.stringify(records));
  return records.map(parseEntry).filter((entry) => entry !== undefined);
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
  const updated = [...entries, { id: draft.id, items: draft.items, date: bangkokDate(now),
    ...(draft.mode === "grocery" ? { mode: draft.mode } : {}) }];
  storage.setItem(diaryStorageKey, JSON.stringify(updated));
  return updated;
}

export function removeEntryItem(storage: DiaryStorage, entryId: string, itemIndex: number) {
  const records = storedRecords(storage);
  const index = records.findIndex((record) => {
    const entry = parseEntry(record);
    // Mali's demo meals are sample-marked fixtures shown as her real diary, so they are removable too.
    return entry !== undefined && (!entry.sample || entry.demoProfile === "healthy") && entry.id === entryId;
  });
  const original = records[index] as { items?: unknown[] } | undefined;
  if (!original || !Array.isArray(original.items) || itemIndex < 0 || itemIndex >= original.items.length) {
    return readDiary(storage);
  }
  // Patch the stored record so unrelated records and unrecognized fields survive a removal.
  original.items = original.items.filter((_, position) => position !== itemIndex);
  if (original.items.length === 0) records.splice(index, 1);
  storage.setItem(diaryStorageKey, JSON.stringify(records));
  return records.map(parseEntry).filter((entry) => entry !== undefined);
}
