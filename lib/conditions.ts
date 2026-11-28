// Condition-aware personalised score: a faithful TypeScript port of Sadhna's
// scoring/kindee_scoring/conditions.py (uploaded by Pratik). This is a separate
// personalised score layered on the kindee_scoring method; it does not change
// lib/scoring.ts or the existing Sodium & Sugar score.
//
// General profiles score exactly as the engine does:
//   limit:  points = max(0, 10 - 10 * max(0, intake/ref - 1))
//   target: points = min(10, 10 * intake/ref)
//   raw     = sum(points) / (10 * known) * 100
// Hypertension, diabetes and high cholesterol get an earlier limit curve
// (sensitivity k) plus an extra deduction running from 1/k to 3x reference,
// capped per nutrient (max_deduction) and overall (max_total_deduction).
// display_score (25..100) = 25 + 0.75 * raw_score.
// Rules come from data/thai_health_guidelines.json (draft, pending team verification).
import guidelines from "../data/thai_health_guidelines.json";

export const LIMIT_NUTRIENTS = ["sodium", "total_sugar", "saturated_fat", "total_fat", "cholesterol"] as const;
export const TARGET_NUTRIENTS = ["protein", "dietary_fibre"] as const;
export const SCORED_NUTRIENTS = [...LIMIT_NUTRIENTS, ...TARGET_NUTRIENTS] as const;
export type ScoredNutrient = typeof SCORED_NUTRIENTS[number];
export type ConditionKey = "hypertension" | "diabetes" | "high_cholesterol";

const POINTS_PER_NUTRIENT = 10;
const DAILY_ENERGY_KEY = "energy";
export const MIN_MEAL_PROPORTION = 0.05;
const POINTS_ZERO_AT = 2.0;
const DEDUCTION_FULL_AT = 3.0;
const MIN_FOCUS_DEDUCTION = 0.5;
const ADULT_MIN_AGE = 18;

// Values from Sadhna thai_rdi.csv (thai_rdi_adults_6 column), embedded exactly.
// Note: her file uses Total Sugar 24 g (Thai DoH 6 tsp/day team decision); the repo
// root thai_rdi.csv and the Sodium & Sugar score use the 65 g label reference.
export const CONDITION_RDI: Record<string, number> = {
  energy: 2000,
  total_fat: 65,
  saturated_fat: 20,
  cholesterol: 300,
  protein: 50,
  carbohydrate: 300,
  dietary_fibre: 25,
  sodium: 2000,
  total_sugar: 24,
  potassium: 3500,
};

const CONDITION_ALIASES: Record<string, ConditionKey> = {
  bp: "hypertension", high_bp: "hypertension", hypertension: "hypertension",
  "high blood pressure": "hypertension",
  sugar: "diabetes", diabetes: "diabetes",
  cholesterol: "high_cholesterol", cholestrol: "high_cholesterol",
  high_cholesterol: "high_cholesterol", "high cholesterol": "high_cholesterol",
};

type RestrictedRule = { sensitivity: number; max_deduction: number };
type ConditionRule = {
  label_en: string; label_th: string;
  restricted_nutrients: Record<string, RestrictedRule>;
  highlight_nutrients?: string[];
  source?: string;
};
export type GuidelineRules = {
  display_scale?: { floor?: number };
  max_total_deduction?: number;
  conditions: Record<string, ConditionRule>;
};
export const conditionRules = guidelines as GuidelineRules;

export type NutrientInput = Partial<Record<string, number | null | undefined>>;

// Python's round(x, n): round half to even on the exact binary value.
function pyRound(x: number, n = 0): number {
  const m = 10 ** n;
  const y = x * m;
  if (y / m === x && Math.abs(y - Math.trunc(y)) === 0.5) {
    const f = Math.floor(y);
    return (f % 2 === 0 ? f : f + 1) / m;
  }
  return Number(x.toFixed(n));
}

// ------------------------------------------------------------------ profile

export type ConditionProfile = {
  status: "general" | "personalised" | "not_applicable";
  rdi: Record<string, number>;
  conditions: ConditionKey[];
  sensitivity: Record<string, number>;
  max_deduction: Record<string, number>;
  highlight_nutrients: string[];
  max_total_deduction: number;
  display_floor: number;
  limitations: string[];
  nutrient_conditions: Record<string, ConditionKey[]>;
  deduction_owner: Record<string, ConditionKey>;
};

export function normaliseConditions(names: readonly unknown[] | undefined | null): ConditionKey[] {
  const out: ConditionKey[] = [];
  for (const c of names ?? []) {
    const key = CONDITION_ALIASES[String(c).trim().toLowerCase()];
    if (key && !out.includes(key)) out.push(key);
  }
  return out;
}

export function resolveProfile(
  profile: { age?: number | null; health_conditions?: readonly unknown[] | null },
  rdi: Record<string, number> = CONDITION_RDI,
  rules: GuidelineRules = conditionRules,
): ConditionProfile {
  const rdiCopy = { ...rdi };
  const floor = Number(rules.display_scale?.floor ?? 25);
  const maxTotal = Number(rules.max_total_deduction ?? 40);
  const conditions = normaliseConditions(profile.health_conditions);

  const age = profile.age;
  if (age !== undefined && age !== null && age < ADULT_MIN_AGE) {
    return {
      status: "not_applicable", rdi: rdiCopy, conditions, sensitivity: {}, max_deduction: {},
      highlight_nutrients: [], max_total_deduction: 0, display_floor: floor,
      limitations: ["Adult references are not suitable for under-18s; no score shown"],
      nutrient_conditions: {}, deduction_owner: {},
    };
  }

  const limitations = age !== undefined && age !== null ? [] : ["Age not provided; adult references assumed"];
  const sens: Record<string, number> = {};
  const maxd: Record<string, number> = {};
  for (const n of SCORED_NUTRIENTS) { sens[n] = 1; maxd[n] = 0; }
  const highlights: string[] = [];
  const ncond: Record<string, ConditionKey[]> = {};
  const owner: Record<string, ConditionKey> = {};
  for (const cond of conditions) {
    const crule = rules.conditions[cond];
    for (const [n, r] of Object.entries(crule.restricted_nutrients)) {
      sens[n] = Math.max(sens[n] ?? 1, Number(r.sensitivity));
      (ncond[n] ??= []).push(cond);
      if (Number(r.max_deduction) > (maxd[n] ?? 0)) {
        maxd[n] = Number(r.max_deduction);
        owner[n] = cond;
      }
    }
    for (const h of crule.highlight_nutrients ?? []) if (!highlights.includes(h)) highlights.push(h);
  }

  return {
    status: conditions.length ? "personalised" : "general", rdi: rdiCopy, conditions,
    sensitivity: sens, max_deduction: maxd, highlight_nutrients: highlights,
    max_total_deduction: maxTotal, display_floor: floor, limitations,
    nutrient_conditions: ncond, deduction_owner: owner,
  };
}

// ------------------------------------------------------------------ maths

function clamp(x: number, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, x));
}

/** 0..1 share lost between 1/k and `end`. k = 1, end = 2 is the engine's function. */
export function limitPenalty(ratio: number, k = 1, end = POINTS_ZERO_AT): number {
  const start = 1 / k;
  return clamp((ratio - start) / (end - start));
}

export function limitPoints(ratio: number, k = 1): number {
  return POINTS_PER_NUTRIENT * (1 - limitPenalty(ratio, k));
}

export function targetPoints(ratio: number): number {
  return Math.min(POINTS_PER_NUTRIENT, POINTS_PER_NUTRIENT * ratio);
}

export function toDisplay(raw: number, floor = 25): number {
  return floor + (100 - floor) * raw / 100;
}

export function mealProportion(nutrients: NutrientInput, dailyEnergy: number): number {
  let energy = nutrients.energy;
  if (energy === null || energy === undefined) {
    const p = nutrients.protein, c = nutrients.carbohydrate, f = nutrients.total_fat;
    if (p != null && c != null && f != null) energy = 4 * p + 4 * c + 9 * f;
    else return MIN_MEAL_PROPORTION;
  }
  return Math.max(MIN_MEAL_PROPORTION, energy / dailyEnergy);
}

// ------------------------------------------------------------------ scoring

export type NutrientLine = {
  nutrient: string;
  intake: number | null;
  reference: number;
  pct_of_reference: number | null;
  points: number | null;
  deduction: number;
  sensitivity: number;
  highlighted: boolean;
  conditions: ConditionKey[];
};

export type FocusLine = {
  nutrient: string;
  condition: ConditionKey;
  all_conditions: ConditionKey[];
  intake: number | null;
  reference: number;
  pct_of_reference: number | null;
  deduction: number | null;
  status: "unknown" | "deducted" | "within_range";
};

export type ConditionScoreResult = {
  status: "scored" | "incomplete" | "no_data" | "not_applicable";
  display_score: number | null;
  raw_score: number | null;
  general_score: number | null;
  total_deduction: number;
  coverage: string;
  proportion: number;
  nutrients: Record<string, NutrientLine>;
  conditions: ConditionKey[];
  limitations: string[];
  deductions_by_condition: Record<string, { total: number; nutrients: Record<string, number> }>;
  focus: FocusLine[];
};

export function concerns(score: ConditionScoreResult): string[] {
  return Object.entries(score.nutrients)
    .filter(([, l]) => l.points !== null && l.points < POINTS_PER_NUTRIENT)
    .map(([n]) => n).sort();
}

/**
 * Score summed nutrient totals.
 * level "meal": references = RDI x meal proportion (pass `proportion` to reuse the
 * original meal's references, e.g. for swaps). level "day": references = full RDI.
 */
export function scoreWithConditions(
  nutrients: NutrientInput, profile: ConditionProfile, level: "meal" | "day" = "meal", proportion?: number,
): ConditionScoreResult {
  if (profile.status === "not_applicable") {
    return {
      status: "not_applicable", display_score: null, raw_score: null, general_score: null,
      total_deduction: 0, coverage: "0/7 nutrients", proportion: 0, nutrients: {},
      conditions: profile.conditions, limitations: [...profile.limitations],
      deductions_by_condition: {}, focus: [],
    };
  }

  const limitations = [...profile.limitations];
  const prop = level === "day" ? 1 : proportion ?? mealProportion(nutrients, profile.rdi[DAILY_ENERGY_KEY]);

  const lines: Record<string, NutrientLine> = {};
  let pointsSum = 0, known = 0, deduction = 0;
  for (const n of SCORED_NUTRIENTS) {
    const ref = profile.rdi[n] * prop;
    const raw = nutrients[n];
    const intake = raw === undefined || raw === null ? null : raw;
    const k = profile.sensitivity[n] ?? 1;
    const hl = profile.highlight_nutrients.includes(n);
    const conds = profile.nutrient_conditions[n] ?? [];
    if (intake === null) {
      lines[n] = { nutrient: n, intake: null, reference: pyRound(ref, 2), pct_of_reference: null, points: null,
        deduction: 0, sensitivity: k, highlighted: hl, conditions: conds };
      continue;
    }
    const ratio = ref > 0 ? intake / ref : 0;
    let pts: number, ded: number;
    if ((LIMIT_NUTRIENTS as readonly string[]).includes(n)) {
      pts = limitPoints(ratio, k);
      ded = (profile.max_deduction[n] ?? 0) * limitPenalty(ratio, k, DEDUCTION_FULL_AT);
    } else {
      pts = targetPoints(ratio); ded = 0;
    }
    pointsSum += pts;
    known += 1;
    deduction += ded;
    lines[n] = { nutrient: n, intake, reference: pyRound(ref, 2), pct_of_reference: pyRound(100 * ratio, 1),
      points: pyRound(pts, 2), deduction: ded, sensitivity: k, highlighted: hl, conditions: conds };
  }

  if (known === 0) {
    return {
      status: "no_data", display_score: null, raw_score: null, general_score: null, total_deduction: 0,
      coverage: "0/7 nutrients", proportion: prop, nutrients: lines, conditions: profile.conditions,
      limitations: [...limitations, "No nutrient data; no score shown"], deductions_by_condition: {}, focus: [],
    };
  }

  // Normalise over known nutrients so unknown values are not treated as 0.
  const general = pointsSum / (POINTS_PER_NUTRIENT * known) * 100;

  // Cap the total, scaling every nutrient's deduction by the same factor.
  let scale = 1;
  if (deduction > profile.max_total_deduction && profile.max_total_deduction > 0) {
    scale = profile.max_total_deduction / deduction;
  }
  deduction = deduction * scale;
  const byCondition: ConditionScoreResult["deductions_by_condition"] = {};
  for (const c of profile.conditions) byCondition[c] = { total: 0, nutrients: {} };
  for (const [n, line] of Object.entries(lines)) {
    if (line.intake === null) continue;
    line.deduction = pyRound(line.deduction * scale, 2);
    const cond = profile.deduction_owner[n];
    if (cond && line.deduction > 0) {
      byCondition[cond].nutrients[n] = line.deduction;
      byCondition[cond].total = pyRound(byCondition[cond].total + line.deduction, 2);
    }
  }
  const focus = focusLines(lines, profile);
  const rawScore = Math.max(0, general - deduction);
  const missing = Object.values(lines).filter((l) => l.intake === null).map((l) => l.nutrient);
  if (missing.length) limitations.push("Unknown values: " + missing.join(", "));

  return {
    status: missing.length ? "incomplete" : "scored",
    display_score: pyRound(toDisplay(rawScore, profile.display_floor), 1),
    raw_score: pyRound(rawScore, 2),
    general_score: pyRound(general, 2),
    total_deduction: pyRound(deduction, 2),
    coverage: `${known}/7 nutrients`,
    proportion: pyRound(prop, 4),
    nutrients: lines,
    conditions: profile.conditions,
    limitations,
    deductions_by_condition: byCondition,
    focus,
  };
}

/** One entry per condition-restricted nutrient, biggest deduction first (raw 0..100 scale). */
function focusLines(lines: Record<string, NutrientLine>, profile: ConditionProfile): FocusLine[] {
  const out: FocusLine[] = [];
  for (const [n, line] of Object.entries(lines)) {
    if (!line.conditions.length) continue;
    out.push({
      nutrient: n,
      condition: profile.deduction_owner[n] ?? line.conditions[0],
      all_conditions: [...line.conditions],
      intake: line.intake,
      reference: line.reference,
      pct_of_reference: line.pct_of_reference,
      deduction: line.intake !== null ? line.deduction : null,
      status: line.intake === null ? "unknown" : line.deduction >= MIN_FOCUS_DEDUCTION ? "deducted" : "within_range",
    });
  }
  // Stable sort, same as Python's sorted().
  return out.sort((a, b) => (b.deduction ?? 0) - (a.deduction ?? 0));
}

export type SwapComparison = {
  before: ConditionScoreResult;
  after: ConditionScoreResult;
  display_delta: number | null;
  raw_delta: number | null;
};

/** Score a swap against the ORIGINAL meal's references (scoring.md, section 3). */
export function compareSwapWithConditions(
  original: NutrientInput, swapped: NutrientInput, profile: ConditionProfile,
): SwapComparison {
  const prop = mealProportion(original, profile.rdi[DAILY_ENERGY_KEY]);
  const before = scoreWithConditions(original, profile, "meal", prop);
  const after = scoreWithConditions(swapped, profile, "meal", prop);
  if (before.raw_score === null || after.raw_score === null) {
    return { before, after, display_delta: null, raw_delta: null };
  }
  return {
    before, after,
    display_delta: pyRound(after.display_score! - before.display_score!, 1),
    raw_delta: pyRound(after.raw_score - before.raw_score, 2),
  };
}
