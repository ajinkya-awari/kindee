import { describe, expect, it } from "vitest";
import { runAgent, runTool, type AgentInput } from "../lib/agent";

const input: AgentInput = { message: "pad kra pao and thai tea", mode: "meal", language: "en", history: [], today: null, context: [] };

describe("agent tools use KinDee's own logic", () => {
  it("prepare_draft keeps only real catalogue ids and valid quantities", () => {
    let reply: unknown;
    runTool("prepare_draft", { entries: [{ id: "TH001", qty: 1 }, { id: "FAKE", qty: 1 }, { id: "TH005", qty: 99 }], unknown: ["moon soup"] }, input, (r) => { reply = r; });
    expect(reply).toEqual({ kind: "draft", items: [{ foodId: "TH001", servings: 1 }], unknown: ["moon soup"], ambiguous: [] });
  });
  it("score_items returns the real Sodium & Sugar score (kra pao + tea = 75)", () => {
    const out = runTool("score_items", { items: [{ id: "TH001", qty: 1 }, { id: "TH005", qty: 1 }] }, input, () => {}) as { score: number };
    expect(out.score).toBe(75);
  });
  it("compare_swaps finds the less-sweet tea within the cap", () => {
    const out = runTool("compare_swaps", { items: [{ id: "TH005", qty: 1 }] }, input, () => {}) as { swaps: { to: { id: string }; priceChangePercent: number }[] };
    expect(out.swaps[0].to.id).toBe("TH005-variant");
    expect(out.swaps[0].priceChangePercent).toBe(0);
  });
  it("search flags Sankalpa's MSG items as informational", () => {
    const out = runTool("search_catalogue", { query: "MAMA" }, input, () => {}) as { results: { msgListed: boolean }[] };
    expect(out.results.length).toBeGreaterThan(0);
    expect(out.results.every((r) => r.msgListed)).toBe(true);
  });
});

describe("runAgent tool loop", () => {
  it("runs tool calls and returns the model's text plus a draft reply", async () => {
    const responses = [
      { choices: [{ message: { role: "assistant", content: null, tool_calls: [{ id: "c1", function: { name: "prepare_draft", arguments: JSON.stringify({ entries: [{ id: "TH001", qty: 1 }, { id: "TH005", qty: 1 }], unknown: [] }) } }] } }] },
      { choices: [{ message: { role: "assistant", content: "Drafted pad kra pao and Thai tea — review to save." } }] },
    ];
    const fake = (async () => new Response(JSON.stringify(responses.shift()))) as unknown as typeof fetch;
    const result = await runAgent(input, "test-key", fake);
    expect(result.text).toContain("Drafted");
    expect(result.reply).toEqual({ kind: "draft", items: [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }], unknown: [], ambiguous: [] });
  });
  it("throws on an OpenAI error so the route returns 503 and the app keeps its local reply", async () => {
    const fake = (async () => new Response("no", { status: 500 })) as unknown as typeof fetch;
    await expect(runAgent(input, "k", fake)).rejects.toThrow();
  });
});

it("recommend_foods returns in-budget items ranked by their own score, per mode", () => {
  const input = { message: "", mode: "meal" as const, language: "en" as const, history: [], today: null, context: [] };
  const out = runTool("recommend_foods", { maxPriceThb: 60, focus: "sugar", category: "any" }, input, () => {}) as { results: { id: string; priceThb: number; itemScore: number }[] };
  expect(out.results.length).toBeGreaterThan(0);
  expect(out.results.every((r) => r.priceThb <= 60 && !r.id.startsWith("SP"))).toBe(true);
  expect(out.results[0].itemScore).toBeGreaterThanOrEqual(out.results.at(-1)!.itemScore);
  const g = runTool("recommend_foods", { maxPriceThb: 0, focus: "sugar", category: "Beverages" }, { ...input, mode: "grocery" }, () => {}) as { results: { id: string }[] };
  expect(g.results.every((r) => r.id.startsWith("SP"))).toBe(true);
});
