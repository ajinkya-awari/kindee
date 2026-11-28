// Port of Sadhna's scoring/tests/test_conditions.py with the same expected numbers.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  CONDITION_RDI, compareSwapWithConditions, limitPoints, resolveProfile, scoreWithConditions, targetPoints,
  type NutrientInput,
} from "../lib/conditions";
import { ConditionScore, conditionAwareSwapDelta, conditionNutrients } from "../components/condition-score";
import { useLanguage } from "../components/language";
import { dictionary, type Language } from "../lib/i18n";

vi.mock("../components/language", () => ({ useLanguage: vi.fn() }));

const RDI = CONDITION_RDI;

const CHIPS = { energy: 160, sodium: 200, total_sugar: 1, total_fat: 10, saturated_fat: 4.5, cholesterol: 0, protein: 2, dietary_fibre: 1 };
const THAI_TEA = { energy: 220, sodium: 80, total_sugar: 38, total_fat: 7, saturated_fat: 5, cholesterol: 15, protein: 3, dietary_fibre: 0 };
const FRIED_CHICKEN = { energy: 400, sodium: 600, total_sugar: 1, total_fat: 24, saturated_fat: 7, cholesterol: 110, protein: 25, dietary_fibre: 0 };
// scoring.md worked example: TH001 + TH005
const SPEC_LUNCH = { energy: 800, sodium: 1180, total_sugar: 35, saturated_fat: 9, total_fat: 28, cholesterol: 130, protein: 32, dietary_fibre: 2 };

function prof(conditions: string[] = [], age: number = 30, rdi?: Record<string, number>) {
  return resolveProfile({ age, health_conditions: conditions }, rdi);
}

describe("k = 1 reproduces the engine", () => {
  it.each([[50, 10], [100, 10], [110, 9], [125, 7.5], [150, 5], [175, 2.5], [200, 0], [250, 0]])(
    "limit %i%% -> %f points", (pct, pts) => { expect(limitPoints(pct / 100)).toBeCloseTo(pts, 6); });
  it.each([[0, 0], [25, 2.5], [50, 5], [75, 7.5], [100, 10], [150, 10]])(
    "target %i%% -> %f points", (pct, pts) => { expect(targetPoints(pct / 100)).toBeCloseTo(pts, 6); });
  it("spec worked example with 65 g sugar", () => {
    const r = scoreWithConditions(SPEC_LUNCH, prof([], 30, { ...RDI, total_sugar: 65 }));
    expect(Math.abs(r.general_score! - 72.77)).toBeLessThanOrEqual(0.01);
    expect(r.total_deduction).toBe(0);
  });
});

describe("display scale", () => {
  it("floor is 25", () => {
    const awful: NutrientInput = Object.fromEntries(Object.entries(FRIED_CHICKEN).map(([k, v]) => [k, v * 50]));
    awful.energy = FRIED_CHICKEN.energy;
    const r = scoreWithConditions(awful, prof(["bp", "sugar", "cholesterol"]));
    expect(r.raw_score).toBe(0);
    expect(r.display_score).toBe(25);
  });
  it("preserves order", () => {
    const scores = [CHIPS, THAI_TEA, FRIED_CHICKEN].map((f) => scoreWithConditions(f, prof(["bp"])));
    const byRaw = scores.map((s) => s.raw_score!).sort((a, b) => a - b);
    const byDisplay = [...scores].sort((a, b) => a.display_score! - b.display_score!).map((s) => s.raw_score);
    expect(byRaw).toEqual(byDisplay);
  });
});

describe("condition sensitivity", () => {
  it("chips lower for hypertension", () => {
    expect(scoreWithConditions(CHIPS, prof(["bp"])).display_score!).toBeLessThan(scoreWithConditions(CHIPS, prof()).display_score!);
  });
  it("sweet tea lower for diabetes", () => {
    expect(scoreWithConditions(THAI_TEA, prof(["sugar"])).display_score!).toBeLessThan(scoreWithConditions(THAI_TEA, prof()).display_score!);
  });
  it("fried chicken lower for cholesterol but not below floor", () => {
    const r = scoreWithConditions(FRIED_CHICKEN, prof(["cholesterol"]));
    expect(r.display_score!).toBeGreaterThanOrEqual(25);
    expect(r.display_score!).toBeLessThan(scoreWithConditions(FRIED_CHICKEN, prof()).display_score!);
  });
  it("unrelated condition does not change score", () => {
    const a = scoreWithConditions(CHIPS, prof()).display_score!;
    const b = scoreWithConditions(CHIPS, prof(["sugar"])).display_score!;
    expect(Math.abs(a - b)).toBeLessThan(2);
  });
  it("comorbidities combine", () => {
    const p = prof(["bp", "sugar", "cholesterol"]);
    expect(new Set(p.conditions)).toEqual(new Set(["hypertension", "diabetes", "high_cholesterol"]));
    expect(p.sensitivity.sodium).toBe(2);
    expect(p.sensitivity.total_sugar).toBe(2);
    expect(p.sensitivity.saturated_fat).toBe(2);
  });
});

describe("data handling", () => {
  it("embedded RDI values (Sadhna thai_rdi.csv)", () => {
    expect(RDI.total_sugar).toBe(24);
    expect(RDI.sodium).toBe(2000);
    expect(RDI.dietary_fibre).toBe(25);
  });
  it("missing values are unknown, not zero", () => {
    const r = scoreWithConditions({ ...CHIPS, sodium: null }, prof(["bp"]));
    expect(r.status).toBe("incomplete");
    expect(r.coverage).toBe("6/7 nutrients");
    expect(r.nutrients.sodium.points).toBeNull();
  });
  it("no data, no score", () => { expect(scoreWithConditions({}, prof()).display_score).toBeNull(); });
  it("under 18 not scored", () => { expect(scoreWithConditions(CHIPS, prof([], 15)).status).toBe("not_applicable"); });
  it("low calorie floor proportion", () => {
    const water = { energy: 0, sodium: 0, total_sugar: 0, total_fat: 0, saturated_fat: 0, cholesterol: 0, protein: 0, dietary_fibre: 0 };
    expect(scoreWithConditions(water, prof()).proportion).toBe(0.05);
  });
  it("day level uses full RDI", () => {
    const day = { energy: 1900, sodium: 1500, total_sugar: 20, total_fat: 50, saturated_fat: 12, cholesterol: 200, protein: 60, dietary_fibre: 25 };
    const r = scoreWithConditions(day, prof(["bp"]), "day");
    expect(r.proportion).toBe(1);
    expect(r.display_score!).toBeGreaterThan(80);
  });
  it("swap uses original references", () => {
    const s = compareSwapWithConditions(THAI_TEA, { ...THAI_TEA, total_sugar: 12, energy: 120 }, prof(["sugar"]));
    expect(s.after.proportion).toBe(s.before.proportion);
  });
  it("less sweet swap gains more for diabetic", () => {
    const less = { ...SPEC_LUNCH, total_sugar: 17, energy: 728 };
    const healthy = compareSwapWithConditions(SPEC_LUNCH, less, prof());
    const diabetic = compareSwapWithConditions(SPEC_LUNCH, less, prof(["sugar"]));
    expect(healthy.display_delta!).toBeGreaterThan(0);
    expect(diabetic.display_delta!).toBeGreaterThan(healthy.display_delta!);
  });
});

describe("per-condition breakdown", () => {
  it("attributes deductions to conditions", () => {
    const bd = scoreWithConditions(FRIED_CHICKEN, prof(["bp", "cholesterol"])).deductions_by_condition;
    expect(new Set(Object.keys(bd))).toEqual(new Set(["hypertension", "high_cholesterol"]));
    expect(Object.keys(bd.hypertension.nutrients)).toEqual(["sodium"]);
    for (const n of Object.keys(bd.high_cholesterol.nutrients)) expect(["saturated_fat", "cholesterol", "total_fat"]).toContain(n);
  });
  it("adds up to total even when capped", () => {
    const awful = { ...FRIED_CHICKEN, sodium: 3000, total_sugar: 60, saturated_fat: 30 };
    const r = scoreWithConditions(awful, prof(["bp", "sugar", "cholesterol"]));
    expect(r.total_deduction).toBeCloseTo(40, 6);
    const sum = Object.values(r.deductions_by_condition).reduce((a, c) => a + c.total, 0);
    expect(Math.abs(sum - 40)).toBeLessThanOrEqual(0.05);
  });
  it("focus lines sorted and labelled", () => {
    const r = scoreWithConditions(CHIPS, prof(["bp", "sugar"]));
    expect(r.focus[0].nutrient).toBe("sodium");
    expect(r.focus[0].status).toBe("deducted");
    const sugar = r.focus.find((f) => f.nutrient === "total_sugar")!;
    expect(sugar.status).toBe("within_range");
    expect(sugar.condition).toBe("diabetes");
  });
  it("focus marks unknown", () => {
    const r = scoreWithConditions({ ...CHIPS, sodium: null }, prof(["bp"]));
    expect(r.focus[0].status).toBe("unknown");
    expect(r.focus[0].deduction).toBeNull();
  });
  it("general profile has no breakdown", () => {
    const r = scoreWithConditions(CHIPS, prof());
    expect(r.deductions_by_condition).toEqual({});
    expect(r.focus).toEqual([]);
  });
});

describe("app integration helpers", () => {
  it("builds nutrients from catalogue items and returns null delta without conditions", () => {
    expect(conditionNutrients([]).sodium).toBeNull();
    expect(conditionAwareSwapDelta([], [], [])).toBeNull();
  });
});

describe("ConditionScore card", () => {
  const lunch = [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }];
  function render(language: Language, conditions: string[], age?: number) {
    vi.mocked(useLanguage).mockReturnValue({ language, labels: dictionary[language] });
    return renderToStaticMarkup(createElement(ConditionScore, { items: lunch, conditions, age }));
  }
  it("renders nothing without conditions", () => { expect(render("en", [])).toBe(""); });
  it("renders the EN diabetes card with focus lines and disclaimer", () => {
    const html = render("en", ["diabetes"]);
    expect(html).toContain("Personal score (Diabetes)");
    expect(html).toContain("/100");
    expect(html).toContain("Total sugar");
    expect(html).toContain("Wellness guidance, not medical advice.");
  });
  it("renders Thai labels", () => {
    const html = render("th", ["bp"]);
    expect(html).toContain("ความดันโลหิตสูง");
    expect(html).toContain("โซเดียม");
  });
  it("does not score under-18s", () => { expect(render("en", ["diabetes"], 15)).toContain("under-18s"); });
  it("swap delta compares against original references", () => {
    const s = conditionAwareSwapDelta(lunch, [{ foodId: "TH001", servings: 1 }], ["diabetes"]);
    expect(s).not.toBeNull();
    expect(s!.after.proportion).toBe(s!.before.proportion);
  });
});
