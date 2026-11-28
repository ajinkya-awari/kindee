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
  expect(findFoods("thai tea", "grocery").every((food) => food.id.startsWith("SP"))).toBe(true); // Kartika's bottled Thai tea, never the cafe drink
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

test("a confirmed turn and its follow-up use the edited servings and omit removed dishes", async () => {
  const { replyForTurn } = await import("../lib/diary-chat");
  const original = chatReply("thai tea and pad kra pao", "meal", "en", null);
  const edited = [{ foodId: "TH005", servings: 2 }];
  const confirmed = new Map([["turn-1", edited]]);
  const reply = replyForTurn("turn-1", original, confirmed);
  expect(reply).toMatchObject({ kind: "draft", items: edited });
  expect(replyForTurn("different-turn", original, confirmed)).toEqual(original);
  expect(chatReply("swap this", "meal", "en", null, "items" in reply ? reply.items : [])).toEqual({ kind: "swaps", items: edited });
});

test("Thai score questions resolve the previous meal or a named dish", () => {
  expect(chatReply("คะแนนมื้อนี้", "meal", "th", null, [tea])).toEqual({ kind: "score", items: [tea] });
  expect(chatReply("คะแนนของชาไทย", "meal", "th", null)).toEqual({ kind: "score", items: [tea] });
});

test("chat swap projections are labelled for the selected servings in both languages", async () => {
  const { projectionLabel } = await import("../components/swap-card");
  const { dictionary } = await import("../lib/i18n");
  expect(projectionLabel(dictionary.en, "items")).toBe("Projected score for these servings");
  expect(projectionLabel(dictionary.th, "items")).toBe("คะแนนตามจำนวนที่เลือกหากเปลี่ยนเมนู");
  expect(projectionLabel(dictionary.en, "day")).toBe(dictionary.en.projectedScore);
  expect(projectionLabel(dictionary.th, "day")).toBe(dictionary.th.projectedScore);
});

test("only contextual meal answers carry their source turn into a swap preview", () => {
  const followup = (question: string, mode: "meal" | "grocery" = "meal") =>
    chatReply(question, mode, "en", null, [tea], "lunch");
  expect(followup("swap this")).toMatchObject({ kind: "swaps", sourceId: "lunch" });
  expect(followup("score this")).toMatchObject({ kind: "score", sourceId: "lunch" });
  expect(followup("swap for thai tea")).not.toHaveProperty("sourceId");
  expect(followup("swap this", "grocery")).not.toHaveProperty("sourceId");
});

test("contextual swap and score turns follow serving edits made after the question", async () => {
  const { replyForTurn } = await import("../lib/diary-chat");
  const edited = [{ ...tea, servings: 2 }];
  const confirmed = new Map([["lunch", edited]]);
  for (const question of ["swap this", "score this"]) {
    const before = chatReply(question, "meal", "en", null, [tea], "lunch");
    expect(replyForTurn("question", before, new Map())).toMatchObject({ items: [tea] });
    const after = replyForTurn("question", before, confirmed);
    expect(after).toMatchObject({ items: edited, sourceId: "lunch" });
    const named = chatReply(question.replace("this", "for thai tea"), "meal", "en", null, edited, "lunch");
    expect(replyForTurn("question", named, confirmed)).toMatchObject({ items: [tea] });
  }
});
