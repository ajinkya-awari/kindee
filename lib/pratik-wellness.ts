import { bangkokDate, dateOffset } from "./diary";
import type { DiaryEntry } from "./types";

type LocalStore = Pick<Storage, "getItem" | "setItem">;
export const wellnessEvent = "kindee.wellness.changed";
const waterSettingsKey = "kindee.water.settings.v1";
const waterDayKey = (day: string) => `kindee.water.v1.${day}`;
const gardenKey = "kindee.garden.v1";

function readValue(storage: LocalStore, key: string): unknown {
  const raw = storage.getItem(key);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function isVolume(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function glasses(storage: LocalStore, day: string) {
  const values = readValue(storage, waterDayKey(day));
  return Array.isArray(values) ? values.filter(isVolume) : [];
}

function waterSettings(storage: LocalStore) {
  const record = readValue(storage, waterSettingsKey);
  return {
    size: isRecord(record) && isVolume(record.size) ? record.size : 250,
    goal: isRecord(record) && isVolume(record.goal) ? record.goal : null,
  };
}

export function readWater(storage: LocalStore, day: string) {
  const values = glasses(storage, day);
  return { count: values.length, volume: values.reduce((sum, ml) => sum + ml, 0), ...waterSettings(storage) };
}

export function changeWater(storage: LocalStore, day: string, direction: 1 | -1) {
  const values = glasses(storage, day);
  if (direction === 1) values.push(waterSettings(storage).size);
  else values.pop();
  storage.setItem(waterDayKey(day), JSON.stringify(values));
}

export function logDisplayedWater(storage: LocalStore, selectedDay: string, direction: 1 | -1, live: boolean, now = new Date()) {
  const today = bangkokDate(now);
  if (live || selectedDay === today) changeWater(storage, today, direction);
}

export function waterGoalProgress(volume: number, goal: number | null) {
  if (!goal) return null;
  const ratio = volume / goal;
  return { fraction: Math.min(1, ratio), percent: Math.round(100 * ratio), now: Math.min(volume, goal) };
}

export function configureWater(storage: LocalStore, size: number, goal: number | null) {
  if (!isVolume(size) || (goal !== null && !isVolume(goal))) throw new Error("Invalid glass size or goal");
  storage.setItem(waterSettingsKey, JSON.stringify({ size, goal }));
}

export const milestones = [
  { id: "lotus", hearts: 1 }, { id: "crown", hearts: 3 },
  { id: "boat", hearts: 5 }, { id: "bloom", hearts: 7 },
] as const;
export type Decoration = typeof milestones[number]["id"];
type GardenAction = "nutrition" | "swap";
export type GardenState = { days: Record<string, GardenAction[]>; hidden: Decoration[] };

export function readGarden(storage: LocalStore): GardenState {
  const value = readValue(storage, gardenKey);
  const days: GardenState["days"] = {};
  if (isRecord(value) && isRecord(value.days)) {
    for (const [day, actions] of Object.entries(value.days)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(actions)) {
        days[day] = actions.filter((action) => action === "nutrition" || action === "swap");
      }
    }
  }
  const hidden = isRecord(value) && Array.isArray(value.hidden) ? value.hidden : [];
  return { days, hidden: milestones.map(({ id }) => id).filter((id) => hidden.includes(id)) };
}

export function saveGardenAction(storage: LocalStore, day: string, action: GardenAction) {
  const garden = readGarden(storage);
  const previous = garden.days[day] ?? [];
  if (previous.includes(action)) return;
  garden.days[day] = [...previous, action];
  storage.setItem(gardenKey, JSON.stringify(garden));
}

export function recordGardenAction(day: string, action: GardenAction) {
  try {
    saveGardenAction(window.localStorage, day, action);
    window.dispatchEvent(new Event(wellnessEvent));
    return true;
  } catch {
    return false;
  }
}

export function toggleDecoration(storage: LocalStore, id: Decoration) {
  const garden = readGarden(storage);
  garden.hidden = garden.hidden.includes(id) ? garden.hidden.filter((item) => item !== id) : [...garden.hidden, id];
  storage.setItem(gardenKey, JSON.stringify(garden));
}

function weekStart(day: string) {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return dateOffset(day, -((weekday + 6) % 7));
}

export function gardenSummary(entries: DiaryEntry[], day: string, garden: GardenState, reviewedToday = false) {
  const mealDays = new Set<string>();
  const previewDays = new Set<string>();
  for (const entry of entries) {
    if (entry.sample || entry.mode === "grocery" || entry.date > day) continue;
    mealDays.add(entry.date);
    if (entry.firstSwapPreview) previewDays.add(entry.date);
  }
  function activities(date: string) {
    const recorded = date <= day ? garden.days[date] : undefined;
    return {
      meal: mealDays.has(date),
      nutrition: (date === day && reviewedToday) || !!recorded?.includes("nutrition"),
      swap: mealDays.has(date) && (previewDays.has(date) || !!recorded?.includes("swap")),
    };
  }
  const weeklyTotals = new Map<string, number>();
  for (const date of mealDays) {
    const done = activities(date);
    if (done.nutrition && done.swap) {
      const start = weekStart(date);
      weeklyTotals.set(start, (weeklyTotals.get(start) ?? 0) + 1);
    }
  }
  const monday = weekStart(day);
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = dateOffset(monday, index);
    return { day: date, count: Object.values(activities(date)).filter(Boolean).length };
  });
  const bestWeek = Math.max(0, ...weeklyTotals.values());
  return {
    today: activities(day), week, weekHearts: weeklyTotals.get(monday) ?? 0,
    earned: milestones.filter((item) => bestWeek >= item.hearts).map((item) => item.id),
  };
}

export type ShareFormat = "story" | "feed";

export function shareCardModel(score: number | null, day: string, format: ShareFormat, includeScore: boolean, includeBouquet = false) {
  const value = score !== null && Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : null;
  return {
    width: 1080, height: format === "story" ? 1920 : 1350,
    score: includeScore ? value : null,
    bouquet: includeBouquet ? { value } : null,
    url: "https://kindee-gamma.vercel.app", day,
  };
}
