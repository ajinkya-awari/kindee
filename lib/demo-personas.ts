import { dateOffset, diaryStorageKey } from "./diary";
import { changeWater, configureWater, saveGardenAction } from "./pratik-wellness";
import type { DiaryEntry } from "./types";

export type DemoPersona = "new" | "diabetes";
const marker = "kindee.demo.profile";
export const profileStorageKey = "kindee.profile.v1";
// Language is a device preference, so it survives persona and profile switches.
export const globalKeys = new Set(["kindee.lang"]);
export const demoProfileRecords = {
  new: { id: "demo-new", name: "New user", conditions: [], dietaryPreferences: [], allergies: [], demo: "new" },
  diabetes: { id: "demo-diabetes", name: "Mali (demo)", age: 58, conditions: ["diabetes"], dietaryPreferences: [], allergies: [], demo: "diabetes" },
} as const;
const idPrefix = "demo-healthy-";
type LocalStorage = Pick<Storage, "key" | "length" | "getItem" | "setItem" | "removeItem">;

// Each inner list is one confirmed meal. These are regular catalogue IDs and servings.
const menus = [
  [["TH022"], ["TH001-variant", "SP095"], ["TH021"]],
  [["TH012"], ["TH013", "SP095"], ["TH002"]],
  [["TH021"], ["TH007", "TH005-variant"]],
  [["TH022"], ["TH020"], ["TH014"]],
  [["TH012"], ["TH006"], ["TH008"]],
  [["TH002", "SP095"], ["TH019"], ["TH022"]],
  [["TH012"], ["TH001-variant", "KR001-less"], ["TH021"]],
  [["TH010"], ["TH017"], ["TH012"]],
] as const;

export function readDemoPersona(storage: Pick<Storage, "getItem">): DemoPersona | null {
  const persona = storage.getItem(marker);
  if (persona === "healthy") return "diabetes"; // Data installed before the rename.
  return persona === "new" || persona === "diabetes" ? persona : null;
}

// Stored entries keep the original "healthy" provenance marker that the diary schema accepts.
export function isHealthyDemoEntry(entry: DiaryEntry) {
  return entry.sample === true && entry.demoProfile === "healthy" && entry.id.startsWith(idPrefix);
}

// Build the entire replacement in memory, using the same water and garden formats as the app.
export function generateDemoPersona(persona: DemoPersona, today: string) {
  const data = new Map<string, string>();
  if (persona !== "new" && persona !== "diabetes") throw new Error("Unknown demo persona");
  data.set(marker, persona);
  data.set(profileStorageKey, JSON.stringify(demoProfileRecords[persona]));
  if (persona === "new") return data;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || dateOffset(today, 0) !== today) throw new Error("Invalid Bangkok date");

  const buffer = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
  const entries: DiaryEntry[] = [];
  configureWater(buffer, 250, 2000);
  for (let offset = 29; offset >= 0; offset--) {
    const date = dateOffset(today, -offset);
    const count = offset % 13 === 12 ? 4 : 6 + (offset + 1) % 3;
    for (let glass = 0; glass < count; glass++) changeWater(buffer, date, 1);
    if (offset === 21) continue;

    // Leave a regular lunch in today’s sample so the stage can preview a real swap.
    const menu = offset === 0 ? [["TH022"], ["TH001", "SP095"], ["TH021"]] : menus[offset % menus.length];
    menu.forEach((foods, index) => entries.push({
      id: `${idPrefix}${date}-${index + 1}`, date, sample: true, demoProfile: "healthy",
      items: foods.map(foodId => ({ foodId, servings: 1 })),
      ...(offset === 29 && index === 1 ? { firstSwapPreview: true } : {}),
    }));
    saveGardenAction(buffer, date, "nutrition");
    if (offset <= 15 || offset % 3 === 0 || offset === 29) saveGardenAction(buffer, date, "swap");
  }
  data.set(diaryStorageKey, JSON.stringify(entries));
  return data;
}

export function installDemoPersona(storage: LocalStorage, persona: DemoPersona, today: string) {
  replaceKindeeData(storage, generateDemoPersona(persona, today));
}

/** Every per-profile KinDee key currently on the device (device-wide keys excluded). */
export function readKindeeData(storage: LocalStorage) {
  const data = new Map<string, string>();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith("kindee.") && !globalKeys.has(key)) {
      const value = storage.getItem(key);
      if (value !== null) data.set(key, value);
    }
  }
  return data;
}

// Replace all per-profile KinDee keys with `next`, restoring the original values on failure.
export function replaceKindeeData(storage: LocalStorage, next: Map<string, string>) {
  const previous = new Map<string, string>();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith("kindee.") && !globalKeys.has(key)) {
      const value = storage.getItem(key);
      if (value !== null) previous.set(key, value);
    }
  }
  try {
    for (const key of previous.keys()) if (!next.has(key)) storage.removeItem(key);
    for (const [key, value] of next) if (previous.get(key) !== value) storage.setItem(key, value);
  } catch (error) {
    // Free newly used space before restoring the original diary after a quota failure.
    for (const key of next.keys()) if (!previous.has(key)) storage.removeItem(key);
    for (const [key, value] of previous) if (storage.getItem(key) !== value) storage.setItem(key, value);
    throw error;
  }
}
