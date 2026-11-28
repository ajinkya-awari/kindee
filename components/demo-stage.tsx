import Link from "next/link";
import { useSyncExternalStore, type MouseEvent } from "react";
import { bangkokDate } from "../lib/diary";
import { installDemoPersona, readDemoPersona } from "../lib/demo-personas";
import { consumeDemoURL, demoRequest, type StagePersona } from "../lib/demo-stage";
import { useLanguage } from "./language";

const eventName = "kindee.demo.changed";
let generation = 0;
let failedURL = "";

function applyRequest() {
  try {
    const installed = consumeDemoURL(new URL(location.href),
      (persona) => installDemoPersona(localStorage, persona, bangkokDate()),
      (path) => history.replaceState(history.state, "", path));
    if (!installed) return;
    failedURL = "";
    generation++;
    window.dispatchEvent(new Event("kindee.lang"));
  } catch { failedURL = location.href; }
  window.dispatchEvent(new Event(eventName));
}

function subscribe(listener: () => void) {
  window.addEventListener(eventName, listener);
  window.addEventListener("storage", listener);
  window.addEventListener("popstate", applyRequest);
  if (failedURL !== location.href) applyRequest();
  return () => {
    window.removeEventListener(eventName, listener);
    window.removeEventListener("storage", listener);
    window.removeEventListener("popstate", applyRequest);
  };
}

function snapshot() {
  if (demoRequest(new URL(location.href))) return failedURL === location.href ? "error" : "loading";
  try { return (readDemoPersona(localStorage) ?? "ordinary") + ":" + generation; }
  catch { return "ordinary:" + generation; }
}

export function useStage() {
  const key = useSyncExternalStore(subscribe, snapshot, () => "ordinary:0");
  const name = key.split(":")[0];
  const persona: StagePersona | null = name === "healthy" || name === "new" ? name : null;
  return { key, persona };
}

export function DemoNotice({ failed }: { failed: boolean }) {
  const { labels } = useLanguage();
  return <main className="dashboard"><p role="status">{failed ? labels.demoFailed : labels.demoLoading}</p>
    {failed && <button onClick={applyRequest}>{labels.demoRetry}</button>}</main>;
}

export function DemoControls() {
  const { labels } = useLanguage();
  function select(event: MouseEvent<HTMLAnchorElement>, persona: StagePersona) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set("demo", persona);
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    applyRequest();
    window.scrollTo(0, 0);
  }
  return <footer className="demo-controls" aria-label={labels.demoProfiles}>
    <strong>{labels.demoProfiles}</strong>
    <Link prefetch={false} href="/?demo=new" onClick={(event) => select(event, "new")}>{labels.demoNew}</Link>
    <Link prefetch={false} href="/?demo=healthy" onClick={(event) => select(event, "healthy")}>{labels.demoHealthy}</Link>
    <small>{labels.demoReplace}</small>
  </footer>;
}
