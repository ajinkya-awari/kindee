import { afterEach, expect, test, vi } from "vitest";

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test("a mounted dashboard updates when Bangkok crosses midnight, on focus, and on return from the background", async () => {
  const { subscribeBangkokDay } = await import("../lib/dashboard-date");
  const events = new EventTarget();
  vi.stubGlobal("window", events);
  vi.stubGlobal("document", new EventTarget());
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-28T16:59:59.500Z"));
  const changed = vi.fn();
  const stop = subscribeBangkokDay(changed);
  vi.advanceTimersByTime(499);
  expect(changed).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(changed).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event("focus"));
  document.dispatchEvent(new Event("visibilitychange"));
  expect(changed).toHaveBeenCalledTimes(3);
  stop();
  vi.advanceTimersByTime(86400000);
  expect(changed).toHaveBeenCalledTimes(3);
});
