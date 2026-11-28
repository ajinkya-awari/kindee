import { afterEach, expect, test, vi } from "vitest";
import { createDraftId } from "../lib/draft-id";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("secure browsers keep using native random UUIDs for distinct drafts", () => {
  const native = vi.spyOn(crypto, "randomUUID");
  const ids = Array.from({ length: 64 }, () => createDraftId());
  expect(native).toHaveBeenCalledTimes(ids.length);
  expect(new Set(ids).size).toBe(ids.length);
});

test("plain HTTP creates distinct draft IDs with getRandomValues alone", () => {
  const getRandomValues = vi.fn(crypto.getRandomValues.bind(crypto));
  vi.stubGlobal("crypto", { getRandomValues });
  const ids = Array.from({ length: 64 }, () => createDraftId());
  expect(getRandomValues).toHaveBeenCalledTimes(ids.length);
  expect(ids.every((id) => typeof id === "string" && id.length > 0)).toBe(true);
  expect(new Set(ids).size).toBe(ids.length);
});
