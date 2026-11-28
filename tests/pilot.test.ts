import { afterEach, beforeEach, expect, test, vi } from "vitest";

const redis = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn(), hlen: vi.fn(), eval: vi.fn() }));
vi.mock("@upstash/redis", () => ({ Redis: class { constructor() { return redis; } } }));

import { GET, POST } from "../app/api/pilot/route";

const valid = {
  firstName: "Test", email: "test@example.com", nearWork: false,
  city: "bangkok", consent: true, website: "", source: "app",
};

function post(payload: unknown) {
  return POST(new Request("http://localhost/api/pilot", {
    method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" },
  }));
}

beforeEach(() => {
  vi.stubEnv("KV_REST_API_URL", "https://example.invalid");
  vi.stubEnv("KV_REST_API_TOKEN", "test-only");
  redis.get.mockResolvedValue("local-test-salt");
  redis.eval.mockResolvedValue(1);
});
afterEach(() => { vi.resetAllMocks(); vi.unstubAllEnvs(); });

test.each([
  { consent: undefined }, { consent: false }, { email: undefined },
  { lineId: "second-contact" }, { email: "invalid" }, { website: "bait" },
  { firstName: "a".repeat(81) }, { email: "a".repeat(250) + "@example.com" },
  { nearWork: "no" }, { city: "invalid" }, { source: "other" },
])("rejects invalid pilot input before storage", async (invalid) => {
  const response = await post({ ...valid, ...invalid });
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "invalid" });
  expect(redis.eval).not.toHaveBeenCalled();
});

test.each([
  valid,
  { ...valid, firstName: undefined, email: undefined, lineId: "test.line", source: "qr" },
])("accepts a consented contact without echoing it", async (input) => {
  const response = await post(input);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(redis.eval).toHaveBeenCalledOnce();
});

test("returns 429 when the atomic Redis write reports a full hourly quota", async () => {
  redis.eval.mockResolvedValue(0);
  expect((await post(valid)).status).toBe(429);
});

test("public GET reads only the number of records", async () => {
  redis.hlen.mockResolvedValue(3);
  const response = await GET();
  expect(await response.json()).toEqual({ count: 3 });
  expect(response.headers.get("cache-control")).toBe("no-store");
  expect(redis.get).not.toHaveBeenCalled();
});

test("rejects oversized bodies and hides storage errors", async () => {
  expect((await post({ ...valid, firstName: "x".repeat(5000) })).status).toBe(413);
  redis.eval.mockRejectedValue(new Error(valid.email));
  const response = await post(valid);
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "unavailable" });
});
