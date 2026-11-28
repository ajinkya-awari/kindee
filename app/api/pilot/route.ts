import { isIP } from "node:net";
import { pilotRedis, pilotSignup, recordsKey, saveSignup } from "../../../lib/pilot";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store" };
const fail = (status: number, error: string) => Response.json({ error }, { status, headers });

export async function GET() {
  try {
    const count = await pilotRedis().hlen(recordsKey);
    return Response.json({ count }, { headers });
  } catch {
    return fail(503, "unavailable");
  }
}

export async function POST(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return fail(415, "invalid");
  }
  const reader = request.body?.getReader();
  if (!reader) return fail(400, "invalid");
  let data: unknown;
  try {
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) {
        await reader.cancel();
        return fail(413, "invalid");
      }
      chunks.push(value);
    }
    data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return fail(400, "invalid");
  } finally {
    reader.releaseLock();
  }
  const parsed = pilotSignup.safeParse(data);
  if (!parsed.success) return fail(400, "invalid");

  // Vercel sets this header at ingress. Local development shares one bucket.
  const ip = process.env.VERCEL === "1"
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim()
    : "127.0.0.1";
  if (!ip || !isIP(ip)) return fail(503, "unavailable");
  try {
    if (!await saveSignup(parsed.data, ip)) return fail(429, "limit");
    return Response.json({ ok: true }, { headers });
  } catch {
    return fail(503, "unavailable");
  }
}
