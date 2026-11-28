// Server-only tool-calling agent, ported from teammate sankygit's api/interpret.js.
// The model handles language; every number comes from KinDee's tested lib/ functions.
import { foodById, mealTotals } from "./catalogue";
import { findFoods, type ChatReply, type DiaryMode } from "./diary-chat";
import type { Language } from "./i18n";
import { scoreBreakdown } from "./scoring";
import { PRICE_CAP_PERCENT, rankSwaps } from "./swaps";
import { foods } from "./catalogue";
import type { MealItem, Nutrients } from "./types";

export type AgentInput = {
  message: string;
  mode: DiaryMode;
  language: Language;
  history: { role: "user" | "assistant"; content: string }[];
  today: (Nutrients & { kcal: number }) | null;
  context: MealItem[];
  profile?: { conditions: ("diabetes" | "hypertension" | "high_cholesterol")[]; dailyBudgetThb?: number } | null;
};
export type AgentResult = { text: string; reply?: ChatReply };

type ToolCall = { id: string; function: { name: string; arguments: string } };
type Message = { role: string; content: string | null; tool_calls?: ToolCall[]; tool_call_id?: string };

const itemsSchema = {
  type: "array", maxItems: 20,
  items: { type: "object", properties: { id: { type: "string" }, qty: { type: "number" } }, required: ["id", "qty"], additionalProperties: false },
};
const tools = [
  ["search_catalogue", "Search KinDee's Thai food catalogue by English or Thai name. Search each dish separately before using its id.", { query: { type: "string" } }],
  ["prepare_draft", "Prepare a reviewable meal draft when the user says what they ate. Include every matched food in one call. List foods not in the catalogue in unknown. The user must confirm in the app; never say it is saved.", { entries: itemsSchema, unknown: { type: "array", items: { type: "string" }, maxItems: 10 } }],
  ["compare_swaps", "Find healthier same-family swaps within the price cap for catalogue items and show swap cards.", { items: itemsSchema }],
  ["score_items", "Calculate the Sodium & Sugar Score (0-100) for catalogue items and show it.", { items: itemsSchema }],
  ["daily_intake", "Read today's confirmed totals and score.", {}],
  ["recommend_foods", "Recommend catalogue foods for an open request (e.g. a low-sugar lunch under 60 baht). Returns items within the budget ranked by their own Sodium & Sugar Score. focus: sugar, sodium or both. maxPriceThb 0 means no limit. Pick the category that matches the request (e.g. Beverages for drinks), or any.", { maxPriceThb: { type: "number" }, focus: { type: "string", enum: ["sugar", "sodium", "both"] }, category: { type: "string", enum: ["any", ...[...new Set(foods.map((f) => f.category))].sort()] } }],
].map(([name, description, properties]) => ({
  type: "function",
  function: { name, description, parameters: { type: "object", properties, required: Object.keys(properties as object), additionalProperties: false } },
}));

function toItems(raw: unknown, mode: DiaryMode): MealItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 20).flatMap((entry) => {
    const id = typeof entry?.id === "string" ? entry.id : "";
    const qty = Number(entry?.qty);
    const food = foodById.get(id);
    if (!food || (mode === "grocery" && !id.startsWith("SP")) || !Number.isFinite(qty) || qty < 0.25 || qty > 10) return [];
    return [{ foodId: id, servings: qty }];
  });
}

function describe(id: string) {
  const f = foodById.get(id)!;
  return { id: f.id, nameEn: f.nameEn, nameTh: f.nameTh, family: f.family, serving: f.serving, priceThb: f.priceSatang / 100,
    sodiumMg: f.sodiumMg, sugarG: f.sugarG, kcal: f.kcal, msgListed: Boolean(f.msg), estimate: true };
}

export function runTool(name: string, args: Record<string, unknown>, input: AgentInput, set: (reply: ChatReply) => void): unknown {
  if (name === "search_catalogue") {
    const query = String(args.query ?? "").slice(0, 80);
    return { results: findFoods(query, input.mode).slice(0, 8).map((f) => describe(f.id)) };
  }
  if (name === "daily_intake") {
    set({ kind: "today", totals: input.today });
    return input.today ? { ...input.today, ...scoreBreakdown(input.today) } : { empty: true };
  }
  if (name === "recommend_foods") {
    const max = Number(args.maxPriceThb) > 0 ? Number(args.maxPriceThb) * 100 : Infinity;
    const focus = args.focus === "sugar" || args.focus === "sodium" ? args.focus : "both";
    const category = typeof args.category === "string" && args.category !== "any" ? args.category : null;
    const ranked = foods.filter((f) => (!category || f.category === category) && (input.mode === "grocery" ? f.id.startsWith("SP") : !f.id.startsWith("SP")) && f.priceSatang > 0 && f.priceSatang <= max)
      .map((f) => ({ f, score: scoreBreakdown(mealTotals([{ foodId: f.id, servings: 1 }])).score }))
      .sort((a, b) => b.score - a.score || (focus === "sodium" ? a.f.sodiumMg - b.f.sodiumMg : focus === "sugar" ? a.f.sugarG - b.f.sugarG
        : a.f.sodiumMg / 2000 + a.f.sugarG / 24 - (b.f.sodiumMg / 2000 + b.f.sugarG / 24)) || a.f.priceSatang - b.f.priceSatang)
      .slice(0, 6);
    return { focus, maxPriceThb: Number.isFinite(max) ? max / 100 : null, results: ranked.map(({ f, score }) => ({ ...describe(f.id), itemScore: score })) };
  }
  const items = toItems(name === "prepare_draft" ? args.entries : args.items, input.mode);
  if (name === "prepare_draft") {
    const unknown = Array.isArray(args.unknown) ? args.unknown.filter((u): u is string => typeof u === "string").slice(0, 10).map((u) => u.slice(0, 80)) : [];
    set({ kind: "draft", items, unknown, ambiguous: [] });
    return { drafted: items.map((i) => ({ ...describe(i.foodId), qty: i.servings })), unknown, note: "Shown to the user for review; not saved." };
  }
  if (!items.length) return { error: "No valid catalogue items. Use search_catalogue first." };
  if (name === "score_items") {
    const totals = mealTotals(items);
    set({ kind: "score", items });
    return { ...totals, ...scoreBreakdown(totals) };
  }
  if (name === "compare_swaps") {
    const totals = mealTotals(items);
    set({ kind: "swaps", items });
    return {
      priceCapPercent: PRICE_CAP_PERCENT,
      swaps: items.flatMap(({ foodId, servings }) => rankSwaps(foodById.get(foodId)!, servings, totals, foods).slice(0, 2)
        .map((s) => ({ from: describe(foodId), to: describe(s.food.id), priceChangePercent: s.percent, projectedScore: s.projected, gain: s.gain }))),
    };
  }
  return { error: "Unknown tool" };
}

const system = (language: Language, mode: DiaryMode) => [
  "You are KinDee (กินดี), a friendly Thai/English food diary assistant for Thai office workers.",
  `Reply in ${language === "th" ? "Thai" : "English"}, in 1-3 short sentences.`,
  "Always use tools for catalogue facts, scores, prices and swaps; never invent foods, numbers or prices. Values are estimates.",
  "Judge ONLY the latest message: if it names foods without asking a question (e.g. \"pad kra pao and thai tea\", \"กินผัดกะเพราไก่กับชาไทย\"), it is logging — search each dish, call prepare_draft once with all matched foods (default qty 1), then call compare_swaps on exactly those items and, in one sentence, proactively recommend the single best swap (mention the price change). Never add foods from earlier messages to a logging draft.",
  "For open requests (what to eat, a budget, low sugar/salt), call recommend_foods and suggest 2-3 named items with price and why.",
  "When they ask for a swap or what to change, call compare_swaps on the relevant items (the previous meal is in context).",
  "Never say you logged, saved or recorded anything: say you drafted it (e.g. \"I've drafted Pad Kra Pao Gai and Cha Thai — tap Review entry to confirm\"); only the user saves, by confirming in the app. Wellness guidance only: no diagnosis, treatment or medical claims.",
  "If an item is msgListed, you may mention MSG is listed on its label (informational only, it does not change the score).",
  `Mode: ${mode === "grocery" ? "groceries (packaged products only)" : "meals"}.`,
].join(" ");

export async function runAgent(input: AgentInput, apiKey: string, fetchImpl: typeof fetch = fetch): Promise<AgentResult> {
  let reply: ChatReply | undefined;
  const set = (r: ChatReply) => { reply = r; };
  const contextNote = input.context.length
    ? `Previous meal in context: ${JSON.stringify(input.context.map((i) => ({ id: i.foodId, qty: i.servings })))}` : "No previous meal in context.";
  const conditions = input.profile?.conditions ?? [];
  const profileNote = [
    conditions.length ? `User health conditions: ${conditions.join(", ")}. Prioritise lower sugar for diabetes, lower sodium for hypertension, lower fat for high_cholesterol; wellness guidance only.` : "No health conditions on file.",
    input.profile?.dailyBudgetThb ? `Daily food budget: ${input.profile.dailyBudgetThb} baht; respect it when recommending.` : "",
  ].join(" ");
  const messages: Message[] = [
    { role: "system", content: system(input.language, input.mode) + " " + contextNote + " " + profileNote },
    ...input.history.slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 500) })),
    { role: "user", content: input.message },
  ];
  const signal = AbortSignal.timeout(12000);
  for (let round = 0; round < 5; round++) {
    const res = await fetchImpl("https://api.openai.com/v1/chat/completions", {
      method: "POST", signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4o-mini", messages, tools, temperature: 0, max_tokens: 400 }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const data = await res.json();
    const msg: Message = data.choices?.[0]?.message;
    if (!msg) throw new Error("Empty response");
    messages.push(msg);
    if (!msg.tool_calls?.length) return { text: (msg.content ?? "").replace(/\*\*/g, "").replace(/^#+\s*/gm, "").slice(0, 800), reply };
    for (const call of msg.tool_calls.slice(0, 8)) {
      let args: Record<string, unknown> = {};
      try { args = JSON.parse(call.function.arguments || "{}"); } catch { /* invalid args → tool error */ }
      const out = runTool(call.function.name, args, input, set);
      messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(out).slice(0, 6000) });
    }
  }
  return { text: "", reply };
}
