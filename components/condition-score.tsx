"use client";

import {
  compareSwapWithConditions, conditionRules, normaliseConditions, resolveProfile, scoreWithConditions,
  type NutrientInput, type SwapComparison,
} from "../lib/conditions";
import { dailyNutrients } from "../lib/nutrition-focus";
import type { MealItem } from "../lib/types";
import { useLanguage } from "./language";

const copy = {
  en: {
    title: "Personal score", scale: "on a 25–100 scale", general: "General score (0–100)",
    deduction: "Condition deduction", focus: "What this score watches", ofReference: "of reference",
    deducted: "Deducted", within_range: "Within range", unknown: "Unknown", noScore: "No personal score yet",
    under18: "Personal scores use adult references and are not shown for under-18s.",
    incomplete: "Some nutrient values are unknown; the score uses the known ones.",
    source: "Condition rules from Sadhna's Thai guidelines (draft, pending team verification). Wellness guidance, not medical advice.",
    nutrients: {
      sodium: "Sodium", total_sugar: "Total sugar", saturated_fat: "Saturated fat", total_fat: "Total fat",
      cholesterol: "Cholesterol", carbohydrate: "Carbohydrates", dietary_fibre: "Fibre", protein: "Protein",
    } as Record<string, string>,
  },
  th: {
    title: "คะแนนส่วนตัว", scale: "จากช่วง 25–100", general: "คะแนนทั่วไป (0–100)",
    deduction: "คะแนนที่หักตามภาวะสุขภาพ", focus: "สิ่งที่คะแนนนี้ติดตาม", ofReference: "ของค่าอ้างอิง",
    deducted: "ถูกหักคะแนน", within_range: "อยู่ในเกณฑ์", unknown: "ไม่มีข้อมูล", noScore: "ยังไม่มีคะแนนส่วนตัว",
    under18: "คะแนนส่วนตัวใช้ค่าอ้างอิงของผู้ใหญ่ จึงไม่แสดงสำหรับผู้ที่อายุต่ำกว่า 18 ปี",
    incomplete: "ค่าสารอาหารบางรายการไม่มีข้อมูล คะแนนคำนวณจากค่าที่มี",
    source: "กฎตามภาวะสุขภาพจากแนวทางสุขภาพไทยที่ Sadhna รวบรวม (ฉบับร่าง รอทีมตรวจสอบ) เป็นคำแนะนำด้านสุขภาวะ ไม่ใช่คำแนะนำทางการแพทย์",
    nutrients: {
      sodium: "โซเดียม", total_sugar: "น้ำตาลทั้งหมด", saturated_fat: "ไขมันอิ่มตัว", total_fat: "ไขมันทั้งหมด",
      cholesterol: "คอเลสเตอรอล", carbohydrate: "คาร์โบไฮเดรต", dietary_fibre: "ใยอาหาร", protein: "โปรตีน",
    } as Record<string, string>,
  },
};

/** Nutrient dict for the condition score, built from dailyNutrients (null = unknown). */
export function conditionNutrients(items: MealItem[]): NutrientInput {
  return dailyNutrients(items);
}

/**
 * Condition-aware swap comparison for other code: scores both item lists at meal level
 * against the ORIGINAL items' references. Returns null when no supported condition is given.
 */
export function conditionAwareSwapDelta(
  originalItems: MealItem[], swappedItems: MealItem[], conditions: string[], age?: number,
): SwapComparison | null {
  if (normaliseConditions(conditions).length === 0) return null;
  const profile = resolveProfile({ age, health_conditions: conditions });
  return compareSwapWithConditions(conditionNutrients(originalItems), conditionNutrients(swappedItems), profile);
}

export function ConditionScore({ items, conditions, age }: { items: MealItem[]; conditions: string[]; age?: number }) {
  const { language } = useLanguage();
  if (conditions.length === 0) return null;
  const t = copy[language];
  const profile = resolveProfile({ age, health_conditions: conditions });
  if (profile.conditions.length === 0) return null;
  const result = scoreWithConditions(conditionNutrients(items), profile, "day");
  const labelKey = language === "th" ? "label_th" : "label_en";
  const names = profile.conditions.map((c) => conditionRules.conditions[c][labelKey]).join(", ");

  return <section className="card condition-score" aria-label={`${t.title} (${names})`}>
    <h2>{t.title} ({names})</h2>
    {result.status === "not_applicable" ? <p className="note">{t.under18}</p>
      : result.display_score === null ? <p className="note">{t.noScore}</p>
        : <>
          <p className="condition-score-main"><strong>{result.display_score}</strong>/100 <small>{t.scale}</small></p>
          <dl className="condition-score-stats">
            <div><dt>{t.general}</dt><dd>{result.general_score}</dd></div>
            <div><dt>{t.deduction}</dt><dd>−{result.total_deduction}</dd></div>
          </dl>
          {result.status === "incomplete" && <p className="note">{t.incomplete}</p>}
          {result.focus.length > 0 && <>
            <h3>{t.focus}</h3>
            <ul className="condition-focus">
              {result.focus.map((f) => <li key={f.nutrient} className={`condition-focus-${f.status}`}>
                <span>{t.nutrients[f.nutrient] ?? f.nutrient}</span>
                <span>{f.pct_of_reference === null ? "–" : `${f.pct_of_reference}% ${t.ofReference}`}</span>
                <span>{f.deduction === null ? "–" : `−${f.deduction}`}</span>
                <span>{t[f.status]}</span>
              </li>)}
            </ul>
          </>}
        </>}
    <p className="note condition-source">{t.source}</p>
  </section>;
}
