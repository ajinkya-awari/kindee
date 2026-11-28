import { dateOffset } from "./diary";
import type { DiaryEntry } from "./types";

export function loggingStreak(entries: DiaryEntry[], today: string) {
  if (!today) return 0;
  const days = new Set<string>();
  const seenIds = new Set<string>();
  for (const entry of entries) {
    if (entry.sample || entry.mode === "grocery" || entry.date > today || seenIds.has(entry.id)) continue;
    days.add(entry.date);
    seenIds.add(entry.id);
  }
  let day = days.has(today) ? today : dateOffset(today, -1);
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = dateOffset(day, -1);
  }
  return streak;
}

export function hasFirstSwap(entries: DiaryEntry[]) {
  return entries.some((entry) => !entry.sample && entry.mode !== "grocery" && entry.firstSwapPreview);
}
