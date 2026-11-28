// Bangkok observes UTC+7 year-round, so its next midnight occurs at 17:00 UTC.
export function subscribeBangkokDay(changed: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function schedule() {
    const now = new Date();
    const next = new Date(now);
    next.setUTCHours(17, 0, 0, 0);
    if (next <= now) next.setUTCDate(next.getUTCDate() + 1);
    timer = setTimeout(refresh, next.getTime() - now.getTime());
  }
  function refresh() {
    clearTimeout(timer);
    changed();
    schedule();
  }
  schedule();
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    clearTimeout(timer);
    window.removeEventListener("focus", refresh);
    document.removeEventListener("visibilitychange", refresh);
  };
}
