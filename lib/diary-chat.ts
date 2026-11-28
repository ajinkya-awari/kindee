import { foodById, foods, mealTotals } from "./catalogue";
import { consumedEntries } from "./diary";
import type { Language } from "./i18n";
import { interpret } from "./interpret";
import type { DiaryEntry, MealItem } from "./types";

export type DiaryMode = "meal" | "grocery";
export type DraftMatch = ReturnType<typeof interpret>;
export type ChatReply =
  | ({ kind: "draft" } & DraftMatch)
  | { kind: "score"; items: MealItem[]; sourceId?: string }
  | { kind: "swaps"; items: MealItem[]; sourceId?: string }
  | { kind: "today"; totals: ReturnType<typeof mealTotals> | null }
  | { kind: "help" };

export function replyForTurn(id: string, reply: ChatReply, confirmed: ReadonlyMap<string, MealItem[]>): ChatReply {
  if (reply.kind === "draft") {
    const items = confirmed.get(id);
    if (items) return { ...reply, items, ambiguous: [] };
  } else if ((reply.kind === "score" || reply.kind === "swaps") && reply.sourceId) {
    const items = confirmed.get(reply.sourceId);
    if (items) return { ...reply, items };
  }
  return reply;
}

function availableInMode(id: string, mode: DiaryMode) {
  return mode === "meal" || id.startsWith("SP");
}

export function findFoods(query: string, mode: DiaryMode) {
  const needle = query.normalize("NFKC").trim().toLowerCase();
  return foods.filter((food) => availableInMode(food.id, mode)
    && [food.id, food.nameEn, food.nameTh, ...food.aliases].some((name) =>
      name.normalize("NFKC").toLowerCase().includes(needle)));
}

export function todaysIntake(entries: DiaryEntry[], today: string) {
  const items = consumedEntries(entries).filter((entry) => entry.date === today && !entry.sample).flatMap((entry) => entry.items);
  return items.length ? mealTotals(items) : null;
}

function interpretForMode(text: string, mode: DiaryMode, language: Language): DraftMatch {
  const raw = interpret(text);
  if (mode === "meal") return raw;
  const items = raw.items.filter((item) => availableInMode(item.foodId, mode));
  const unknown = [...raw.unknown];
  const ambiguous: DraftMatch["ambiguous"] = [];
  for (const item of raw.items.filter((item) => !availableInMode(item.foodId, mode))) {
    const food = foodById.get(item.foodId)!;
    unknown.push(raw.items.length === 1 && !raw.unknown.length && !raw.ambiguous.length ? text
      : language === "th" ? food.nameTh : food.nameEn);
  }
  for (const match of raw.ambiguous) {
    const ids = match.foodIds.filter((id) => availableInMode(id, mode));
    if (ids.length > 1) ambiguous.push({ ...match, foodIds: ids });
    else if (ids.length === 1) items.push({ foodId: ids[0], servings: match.servings });
    else unknown.push(match.text);
  }
  return { items, unknown, ambiguous };
}

export function chatReply(message: string, mode: DiaryMode, language: Language,
  today: ReturnType<typeof mealTotals> | null, context?: MealItem[], sourceId?: string): ChatReply {
  if (/today|so far|วันนี้/iu.test(message) && /score|intake|nutrient|sugar|sodium|calories|คะแนน|สารอาหาร|น้ำตาล|โซเดียม|พลังงาน|แคลอรี/iu.test(message)) {
    return { kind: "today", totals: today };
  }
  const swap = /(?:\bswaps?\b|ทดแทน|เปลี่ยนเมนู|เปลี่ยนเป็น)/iu.test(message);
  const score = /(?:\bscore\b|คะแนน)/iu.test(message);
  if (swap || score) {
    const subject = message.replace(/^.*?(?:\bswaps?\b|\bscore\b|คะแนน|ทดแทน|เปลี่ยนเมนู|เปลี่ยนเป็น)\s*(?:for\s+|of\s+|ของ|สำหรับ)?/iu, "").replace(/[?？!]+$/u, "").trim();
    const matched = interpretForMode(subject, mode, language);
    const items = matched.items.length && !matched.unknown.length && !matched.ambiguous.length ? matched.items
      : /^(this|it|that|มื้อนี้|รายการนี้|นี้)?$/iu.test(subject) ? context : undefined;
    if (!items?.length) return { kind: "help" };
    return { kind: swap ? "swaps" : "score", items,
      ...(mode === "meal" && sourceId && items === context ? { sourceId } : {}) };
  }
  if (/[?？]|^(?:what|why|how|which|can|compare|recommend)\b|ไหม|อย่างไร/iu.test(message)) return { kind: "help" };
  return { kind: "draft", ...interpretForMode(message, mode, language) };
}
