import { useMemo, useSyncExternalStore } from "react";
import { generateDemoPersona, profileStorageKey, readKindeeData, replaceKindeeData } from "./demo-personas";

export type Condition = "diabetes" | "hypertension" | "high_cholesterol";
export type Profile = {
  id: string; name: string; age?: number; conditions: Condition[];
  dietaryPreferences: string[]; allergies: string[]; dailyBudgetThb?: number; demo?: "new" | "diabetes";
};
export type ProfileSummary = { id: string; name: string; demo?: "new" | "diabetes" };
type ProfileStorage = Pick<Storage, "key" | "length" | "getItem" | "setItem" | "removeItem">;

export const conditionOptions = ["diabetes", "hypertension", "high_cholesterol"] as const;
export const dietaryOptions = ["vegetarian", "no_pork", "no_beef", "halal"] as const;
export const allergyOptions = ["peanuts", "shellfish", "milk", "egg", "gluten", "soy"] as const;
export const profileEvent = "kindee.profile.changed";
// Deliberately outside the "kindee." prefix, so installing a demo persona never wipes saved profiles.
export const vaultPrefix = "kindeevault:";
export const vaultIndexKey = "kindeevault-index";
export const builtInProfiles: ProfileSummary[] = [
  { id: "demo-new", name: "New user", demo: "new" },
  { id: "demo-diabetes", name: "Returning user — Diabetes", demo: "diabetes" },
];

/** "none" in the UI is the empty list: picking None clears conditions, picking a condition clears None. */
export function toggleCondition(current: Condition[], choice: Condition | "none", checked: boolean): Condition[] {
  if (choice === "none") return checked ? [] : current;
  return checked ? [...new Set([...current, choice])] : current.filter((value) => value !== choice);
}

/** Same rule for dietary preferences and allergies, whose "none" also means an empty list. */
export function toggleOption(current: string[], choice: string, checked: boolean): string[] {
  if (choice === "none") return checked ? [] : current;
  return checked ? [...new Set([...current, choice])] : current.filter((value) => value !== choice);
}

export function parseProfile(raw: string | null): Profile | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    if (typeof value?.id !== "string" || typeof value?.name !== "string") return null;
    const list = (input: unknown) => Array.isArray(input) ? input.filter((item): item is string => typeof item === "string") : [];
    const number = (input: unknown) => typeof input === "number" && Number.isFinite(input) && input >= 0 ? input : undefined;
    return {
      id: value.id, name: value.name, age: number(value.age),
      conditions: list(value.conditions).filter((item): item is Condition => (conditionOptions as readonly string[]).includes(item)),
      dietaryPreferences: list(value.dietaryPreferences), allergies: list(value.allergies),
      dailyBudgetThb: number(value.dailyBudgetThb),
      demo: value.demo === "new" || value.demo === "diabetes" ? value.demo : undefined,
    };
  } catch { return null; }
}

export function readProfile(storage: Pick<Storage, "getItem">): Profile | null {
  return parseProfile(storage.getItem(profileStorageKey));
}

function readIndex(storage: Pick<Storage, "getItem">): ProfileSummary[] {
  try {
    const value = JSON.parse(storage.getItem(vaultIndexKey) ?? "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item?.id === "string" && typeof item?.name === "string") : [];
  } catch { return []; }
}

function writeIndex(storage: ProfileStorage, profile: Profile) {
  if (profile.demo) return;
  const index = readIndex(storage).filter((item) => item.id !== profile.id);
  storage.setItem(vaultIndexKey, JSON.stringify([...index, { id: profile.id, name: profile.name }]));
}

/** Built-in demo profiles first, then profiles created on this device. */
export function listProfiles(storage: Pick<Storage, "getItem">): ProfileSummary[] {
  return [...builtInProfiles, ...readIndex(storage).filter((item) => !builtInProfiles.some((b) => b.id === item.id))];
}

/** Edit the current profile record in place; its diary and other data are untouched. */
export function saveProfile(storage: ProfileStorage, profile: Profile) {
  storage.setItem(profileStorageKey, JSON.stringify(profile));
  writeIndex(storage, profile);
}

function snapshotCurrent(storage: ProfileStorage) {
  const id = readProfile(storage)?.id ?? "demo-new";
  storage.setItem(vaultPrefix + id, JSON.stringify(Object.fromEntries(readKindeeData(storage))));
}

/** Store the current profile's data, then start a new, empty profile with the given details. */
export function createProfile(storage: ProfileStorage, details: Omit<Profile, "id" | "demo">, id = "profile-" + Date.now().toString(36)) {
  snapshotCurrent(storage);
  const profile: Profile = { ...details, id };
  replaceKindeeData(storage, new Map([[profileStorageKey, JSON.stringify(profile)]]));
  writeIndex(storage, profile);
  return profile;
}

/**
 * Save every per-profile "kindee." key of the current profile into its vault, then restore the
 * target profile's vault. Without one, demo ids install their demo persona and others start empty.
 */
export function switchProfile(storage: ProfileStorage, toId: string, today: string) {
  snapshotCurrent(storage);
  const saved = storage.getItem(vaultPrefix + toId);
  let next: Map<string, string> | null = null;
  if (saved) {
    try { next = new Map(Object.entries(JSON.parse(saved) as Record<string, string>)); } catch { next = null; }
  }
  // A saved demo diary from an earlier Bangkok day would show an empty "today": regenerate it.
  if (next && toId === "demo-diabetes" && !hasEntryOn(next, today)) next = null;
  if (!next) {
    const builtIn = builtInProfiles.find((item) => item.id === toId);
    if (builtIn?.demo) next = generateDemoPersona(builtIn.demo, today);
    else {
      const name = readIndex(storage).find((item) => item.id === toId)?.name ?? toId;
      next = new Map([[profileStorageKey, JSON.stringify({ id: toId, name, conditions: [], dietaryPreferences: [], allergies: [] })]]);
    }
  }
  // Data saved before any profile existed belongs to the default New user.
  if (!next.has(profileStorageKey) && toId === "demo-new") next.set(profileStorageKey, generateDemoPersona("new", today).get(profileStorageKey)!);
  replaceKindeeData(storage, next);
  return readProfile(storage);
}

function hasEntryOn(data: Map<string, string>, day: string) {
  try {
    const entries = JSON.parse(data.get("kindee.diary.v1") ?? "[]") as { date?: string }[];
    return Array.isArray(entries) && entries.some((entry) => entry?.date === day);
  } catch { return false; }
}

/** Open a fresh copy of a demo persona (for ?demo= links) after saving the current profile. */
export function openDemoProfile(storage: ProfileStorage, demo: "new" | "diabetes", today: string) {
  snapshotCurrent(storage);
  replaceKindeeData(storage, generateDemoPersona(demo, today));
}

function subscribe(listener: () => void) {
  window.addEventListener(profileEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(profileEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

function rawProfile() {
  try { return localStorage.getItem(profileStorageKey); } catch { return null; }
}

/** The current profile, kept in sync with "kindee.profile.changed" events. */
export function useProfile(): Profile | null {
  const raw = useSyncExternalStore(subscribe, rawProfile, () => null);
  return useMemo(() => parseProfile(raw), [raw]);
}
