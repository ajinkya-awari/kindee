import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { saveSignupScript } from "../lib/pilot";

test.skipIf(!process.env.PILOT_TEST_REDIS_SOCKET)(
  "Redis allows 40 distinct contacts per IP, rejects the 41st and frees capacity after an hour",
  () => {
    const namespace = "pilot-test:" + randomUUID();
    const records = namespace + ":records";
    const ipA = namespace + ":ip-a";
    const ipB = namespace + ":ip-b";
    const cli = (...args: string[]) => execFileSync(process.env.PILOT_TEST_REDIS_CLI || "redis-cli",
      ["-s", process.env.PILOT_TEST_REDIS_SOCKET!, "--raw", ...args], { encoding: "utf8" }).trim();
    const save = (id: string, ip = ipA, now = 100) =>
      cli("EVAL", saveSignupScript, "2", records, ip, String(now), id, "{}");
    try {
      expect(save("one")).toBe("1");
      expect(save("one")).toBe("1");
      for (let n = 2; n <= 40; n++) expect(save("contact-" + n)).toBe("1");
      expect(save("contact-41")).toBe("0");
      expect(save("other", ipB)).toBe("1");
      expect(save("contact-41", ipA, 3600099)).toBe("0");
      expect(save("contact-41", ipA, 3600100)).toBe("1");
      expect(cli("HLEN", records)).toBe("42");
      expect(Number(cli("TTL", ipA))).toBeGreaterThan(0);
    } finally {
      cli("DEL", records, ipA, ipB);
    }
  },
);
