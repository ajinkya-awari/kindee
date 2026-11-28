import { createHmac, randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";
import { z } from "zod";

export const pilotSignup = z.strictObject({
  firstName: z.string().trim().max(80).optional(),
  email: z.email().max(254).optional(),
  lineId: z.string().regex(/^[a-z0-9._-]{1,20}$/i).optional(),
  nearWork: z.boolean(),
  city: z.enum(["bangkok", "other-thai-city", "outside-thailand"]),
  consent: z.literal(true),
  source: z.enum(["app", "qr"]),
  website: z.literal(""),
}).refine(({ email, lineId }) => Boolean(email) !== Boolean(lineId));

export function pilotRedis() {
  const { KV_REST_API_URL: url, KV_REST_API_TOKEN: token } = process.env;
  if (!url || !token) throw new Error("Pilot storage unavailable");
  return new Redis({ url, token, enableAutoPipelining: false });
}

// A preview or local smoke test must never contribute to the production count.
const prefix = "kindee:pilot:v1:" + (process.env.VERCEL_ENV || "development");
export const recordsKey = prefix + ":records";

// Check quota and deduplicate in the same write, including concurrent requests.
export const saveSignupScript = `
local now = tonumber(ARGV[1])
redis.call('ZREMRANGEBYSCORE', KEYS[2], '-inf', now - 3600000)
if redis.call('ZCARD', KEYS[2]) >= 40 then return 0 end
if redis.call('HSETNX', KEYS[1], ARGV[2], ARGV[3]) == 1 then
  redis.call('ZADD', KEYS[2], now, ARGV[2])
  redis.call('EXPIRE', KEYS[2], 3600)
end
return 1
`;

export async function saveSignup(input: z.infer<typeof pilotSignup>, ip: string) {
  const redis = pilotRedis();
  const saltKey = prefix + ":salt";
  let salt = await redis.get<string>(saltKey);
  if (!salt) {
    await redis.set(saltKey, randomBytes(32).toString("hex"), { nx: true });
    salt = await redis.get<string>(saltKey);
    if (!salt) throw new Error("Pilot storage unavailable");
  }
  const digest = (value: string) => createHmac("sha256", salt).update(value).digest("hex");
  const contactType = input.email ? "email" : "line";
  const contact = input.email ?? input.lineId!;
  const contactId = digest(contactType + ":" + contact.toLowerCase());
  const ipKey = prefix + ":limit:" + digest("ip:" + ip);
  const now = new Date();
  const record = {
    firstName: input.firstName || undefined, contactType, contact, nearWork: input.nearWork,
    city: input.city, source: input.source, consent: input.consent, consentVersion: 1,
    signedUpAt: now.toISOString(),
  };
  return await redis.eval(saveSignupScript, [recordsKey, ipKey],
    [now.getTime(), contactId, JSON.stringify(record)]) === 1;
}
