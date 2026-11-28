import { expect, test } from "vitest";
import { generateDemoPersona } from "../lib/demo-personas";
import { diaryStorageKey, readDiary, removeEntryItem } from "../lib/diary";
import { switchProfile } from "../lib/profiles";

function mem(init: Map<string,string> = new Map()) {
  const m = new Map(init);
  return { get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } };
}
test("demo meals: Remove works on Mali's today meal", () => {
  const s = mem(generateDemoPersona("diabetes", "2026-11-29"));
  const today = readDiary(s).filter((e) => e.date === "2026-11-29");
  const before = today.length;
  removeEntryItem(s, today[0].id, 0);
  expect(readDiary(s).filter((e) => e.date === "2026-11-29").length).toBeLessThan(before);
});
test("menu switch to diabetes after the Bangkok date changes", () => {
  const s = mem();
  switchProfile(s, "demo-diabetes", "2026-11-28");
  switchProfile(s, "demo-new", "2026-11-29");
  switchProfile(s, "demo-diabetes", "2026-11-29");
  expect(JSON.parse(s.getItem(diaryStorageKey)!).some((e: {date: string}) => e.date === "2026-11-29")).toBe(true);
});
