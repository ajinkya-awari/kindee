import { isHealthyDemoEntry } from "./demo-personas";
import type { DiaryEntry } from "./types";

export type StagePersona = "new" | "healthy";
export function demoRequest(url: URL): StagePersona | null {
  const value = url.searchParams.get("demo");
  return value === "new" || value === "healthy" ? value : null;
}

export function consumeDemoURL(url: URL, install: (persona: StagePersona) => void, replace: (path: string) => void) {
  const persona = demoRequest(url);
  if (!persona) return false;
  install(persona);
  url.searchParams.delete("demo");
  replace(url.pathname + url.search + url.hash);
  return true;
}

// Only Mali's explicitly marked fixtures participate in her simulated diary.
// The persisted records, including their provenance, stay intact.
export function stageEntries(entries: DiaryEntry[], persona: StagePersona | null): DiaryEntry[] {
  if (persona !== "healthy") return entries;
  return entries.map((entry) => isHealthyDemoEntry(entry) ? { ...entry, sample: undefined } : entry);
}
