import { expect, test } from "vitest";
import { chatReply, findFoods, todaysIntake } from "../lib/diary-chat";

const tea = { foodId: "TH005", servings: 1 };
test("local chat uses the Thai parser, keeps unmatched phrases and limits grocery drafts to packaged items", () => {
  expect(chatReply("ขอชาไทยหวานน้อยหนึ่งแก้ว กับ mystery", "meal", "en", null)).toEqual({
    kind: "draft", items: [{ foodId: "TH005-variant", servings: 1 }], unknown: ["mystery"], ambiguous: [],
  });
  expect(chatReply("thai tea", "grocery", "en", null)).toMatchObject({ kind: "draft", items: [], unknown: ["thai tea"] });
  const packaged = findFoods("มาม่า", "grocery");
  expect(packaged.length).toBeGreaterThan(0);
  expect(packaged.every((food) => food.id.startsWith("SP"))).toBe(true);
  expect(findFoods("thai tea", "grocery")).toEqual([]);
});

test("score and swap questions return read-only answers", () => {
  expect(chatReply("find a swap for thai tea", "meal", "en", null)).toEqual({ kind: "swaps", items: [tea] });
  expect(chatReply("score this", "meal", "en", null, [tea])).toEqual({ kind: "score", items: [tea] });
  expect(chatReply("what is the weather?", "meal", "en", null)).toEqual({ kind: "help" });
});

test("daily chat questions use confirmed consumed meals only and keep an empty day empty", () => {
  const date = "2026-11-28";
  const meal = { id: "consumed", date, items: [tea] };
  const other = [{ ...meal, date: "2026-11-27" }, { ...meal, sample: true as const }, { ...meal, mode: "grocery" as const }];
  expect(todaysIntake(other, date)).toBeNull();
  const totals = todaysIntake([...other, meal], date);
  expect(totals).toEqual({ sodiumMg: 80, sugarG: 30, kcal: 250 });
  expect(chatReply("วันนี้ได้รับน้ำตาลเท่าไหร่", "meal", "en", totals)).toEqual({ kind: "today", totals });
  expect(chatReply("What is my score today?", "meal", "en", null)).toEqual({ kind: "today", totals: null });
});
