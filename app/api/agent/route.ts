import { z } from "zod";
import { runAgent } from "../../../lib/agent";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };

const item = z.object({ foodId: z.string().max(40), servings: z.number().min(0.01).max(100) });
const totals = z.object({ sodiumMg: z.number(), sugarG: z.number(), kcal: z.number() }).nullable();
const body = z.object({
  message: z.string().trim().min(1).max(500),
  mode: z.enum(["meal", "grocery"]),
  language: z.enum(["en", "th"]),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(800) })).max(12).default([]),
  today: totals.default(null),
  context: z.array(item).max(20).default([]),
  profile: z.object({
    conditions: z.array(z.enum(["diabetes", "hypertension", "high_cholesterol"])).max(3),
    dailyBudgetThb: z.number().min(0).max(100000).optional(),
  }).nullable().default(null),
});

// Simple per-instance limiter (Sankalpa's approach): 60 requests per IP per minute (one shared venue IP).
const hits = new Map<string, { count: number; until: number }>();
function limited(ip: string) {
  const now = Date.now();
  for (const [key, value] of hits) if (value.until <= now) hits.delete(key);
  const bucket = hits.get(ip) ?? { count: 0, until: now + 60_000 };
  hits.set(ip, bucket);
  return ++bucket.count > 60;
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return Response.json({ error: "unavailable" }, { status: 503, headers });
  let json: unknown;
  try { json = await request.json(); } catch { return Response.json({ error: "invalid" }, { status: 400, headers }); }
  const parsed = body.safeParse(json);
  if (!parsed.success) return Response.json({ error: "invalid" }, { status: 400, headers });
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "limit" }, { status: 429, headers });
  try {
    return Response.json(await runAgent(parsed.data, apiKey), { headers });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
}
