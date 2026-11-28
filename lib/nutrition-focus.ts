import details from "../data/nutrition-details.json";
import { foodById, mealTotals } from "./catalogue";
import type { MealItem } from "./types";

// Labels, reference kinds and ordering follow Prateek's dc7c3b3 experience-data.js,
// experience.js and reference-kinds.js. References come from the team's thai_rdi.csv.
export const nutritionRows = [
  { key: "sodium", en: "Sodium", th: "โซเดียม", unit: "mg", reference: 2000, kind: "limit" },
  { key: "total_sugar", en: "Total sugar", th: "น้ำตาลทั้งหมด", unit: "g", reference: 65, kind: "limit" },
  { key: "saturated_fat", en: "Saturated fat", th: "ไขมันอิ่มตัว", unit: "g", reference: 20, kind: "limit" },
  { key: "total_fat", en: "Total fat", th: "ไขมันทั้งหมด", unit: "g", reference: 65, kind: "limit" },
  { key: "cholesterol", en: "Cholesterol", th: "คอเลสเตอรอล", unit: "mg", reference: 300, kind: "limit" },
  { key: "protein", en: "Protein", th: "โปรตีน", unit: "g", reference: 50, kind: "target" },
  { key: "dietary_fibre", en: "Fibre", th: "ใยอาหาร", unit: "g", reference: 25, kind: "target" },
  { key: "carbohydrate", en: "Carbohydrates", th: "คาร์โบไฮเดรต", unit: "g", reference: 300, kind: "reference" },
  { key: "energy", en: "Energy", th: "พลังงาน", unit: "kcal", reference: 2000, kind: "reference" },
  { key: "potassium", en: "Potassium", th: "โพแทสเซียม", unit: "mg", reference: 3500, kind: "target" },
  { key: "added_sugar", en: "Added sugar", th: "น้ำตาลเติม", unit: "g", reference: null, kind: null },
  { key: "free_sugar", en: "Free sugar", th: "น้ำตาลอิสระ", unit: "g", reference: null, kind: null },
] as const;

type Nutrient = typeof nutritionRows[number]["key"];
type PortionDetails = { serving: string; size: number; nutrients: Partial<Record<Nutrient, number>> };
// Additional estimates from dc7c3b3:src/catalogue.json, matched by ID, Thai name,
// serving label and size. The canonical app supplies its own sodium, sugar and kcal.
const portions: Record<string, PortionDetails> = details;

export function dailyNutrients(items: MealItem[]) {
  const canonical = mealTotals(items);
  const portionsForMeals = items.map(({ foodId, servings }) => {
    const food = foodById.get(foodId);
    const extra = portions[foodId];
    const nutrients = food && extra && extra.serving === food.serving && extra.size === food.servingSize ? extra.nutrients : undefined;
    return { servings, nutrients, food };
  });
  const completeMealList = items.length > 0 && portionsForMeals.every(({ food }) => food !== undefined);
  const totals = {} as Record<Nutrient, number | null>;
  for (const { key } of nutritionRows) {
    if (!completeMealList) { totals[key] = null; continue; }
    if (key === "sodium") { totals[key] = canonical.sodiumMg; continue; }
    if (key === "total_sugar") { totals[key] = canonical.sugarG; continue; }
    if (key === "energy") { totals[key] = canonical.kcal; continue; }
    let sum: number | null = 0;
    for (const { servings, nutrients } of portionsForMeals) {
      const value = nutrients?.[key];
      if (value === undefined) { sum = null; break; }
      sum += value * servings;
    }
    totals[key] = sum;
  }
  return totals;
}

export const focusCopy = {
  en: { full: "All nutrients", unavailable: "Unavailable", limit: "Thai upper reference", target: "Intake target", reference: "Thai reference",
    source: "Additional nutrients are per-serving estimates from foods.csv and products.csv. A total is unavailable when any logged serving lacks an estimate.",
    sugar: "The Thai label reference is 65 g of total sugar. KinDee uses a 24 g total-sugar proxy in its score. The catalogue has no separate estimates for added or free sugar." },
  th: { full: "สารอาหารทั้งหมด", unavailable: "ไม่มีข้อมูล", limit: "ค่าอ้างอิงสูงสุดของไทย", target: "เป้าหมายการบริโภค", reference: "ค่าอ้างอิงไทย",
    source: "สารอาหารเพิ่มเติมเป็นค่าประมาณต่อหนึ่งหน่วยบริโภคจาก foods.csv และ products.csv หากรายการใดไม่มีค่าประมาณ จะไม่แสดงยอดรวมของสารอาหารนั้น",
    sugar: "ฉลากอาหารไทยใช้น้ำตาลทั้งหมด 65 กรัมเป็นค่าอ้างอิง กินดีใช้น้ำตาลทั้งหมด 24 กรัมเป็นเกณฑ์ประมาณในการคำนวณคะแนน ฐานข้อมูลไม่ได้แยกน้ำตาลเติมและน้ำตาลอิสระ" },
};
