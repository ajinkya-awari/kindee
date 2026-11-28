import { expect, test } from "vitest";
import { bangkokDate } from "../lib/diary";
import { hasFirstSwap, loggingStreak } from "../lib/streak";
import type { DiaryEntry } from "../lib/types";

function meal(date: string, extra: Partial<DiaryEntry> = {}): DiaryEntry {
  return { id: date, date, items: [{ foodId: "TH005", servings: 1 }], ...extra };
}

test("counts consecutive logged Bangkok dates across a year boundary and keeps yesterday active", () => {
  const entries = [meal("2026-12-31"), meal("2026-12-30"), meal("2026-12-31", { id: "dinner" })];
  const today = bangkokDate(new Date("2026-12-31T17:00:00Z"));
  expect(loggingStreak(entries, today)).toBe(2);
  expect(loggingStreak([...entries, meal(today)], today)).toBe(3);
  expect(loggingStreak(entries, "2027-01-02")).toBe(0);
});

test("samples and future meals cannot start or bridge a streak", () => {
  const entries = [meal("2026-11-26"), meal("2026-11-27", { sample: true }), meal("2026-11-29")];
  expect(loggingStreak(entries, "2026-11-28")).toBe(0);
  expect(loggingStreak([...entries, meal("2026-11-28")], "2026-11-28")).toBe(1);
  expect(loggingStreak([], "")).toBe(0);
});

test("the first swap badge requires a preview on a real confirmed meal", () => {
  expect(hasFirstSwap([meal("2026-11-28"), meal("2026-11-27", { firstSwapPreview: true, sample: true })])).toBe(false);
  expect(hasFirstSwap([meal("2026-11-26", { firstSwapPreview: true })])).toBe(true);
});

test("a second copy of the same saved meal cannot extend a streak on another day", () => {
  const entries = [meal("2026-11-27", { id: "lunch" }), meal("2026-11-28", { id: "lunch" })];
  expect(loggingStreak(entries, "2026-11-28")).toBe(1);
});

test("shopping cannot start or bridge a meal streak or earn First swap", () => {
  const groceries = meal("2026-11-27", { mode: "grocery", firstSwapPreview: true });
  expect(loggingStreak([meal("2026-11-26"), groceries], "2026-11-28")).toBe(0);
  expect(hasFirstSwap([groceries])).toBe(false);
});
