import { dateOffset } from "../lib/diary";
import type { DiaryEntry } from "../lib/types";

export function sampleDiary(today: string): DiaryEntry[] {
  return [
    { id: "sample-yesterday", date: dateOffset(today, -1), sample: true, items: [
      { foodId: "TH001", servings: 1 }, { foodId: "TH002", servings: 1 }, { foodId: "TH005", servings: 1 },
    ] },
    { id: "sample-week", date: dateOffset(today, -6), sample: true, items: [
      { foodId: "TH002", servings: 2 }, { foodId: "TH005", servings: 1 },
    ] },
    { id: "sample-month", date: dateOffset(today, -14), sample: true, items: [
      { foodId: "TH001", servings: 2 }, { foodId: "TH005", servings: 1 },
    ] },
  ];
}
