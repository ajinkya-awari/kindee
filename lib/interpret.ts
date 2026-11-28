import { foods } from "./catalogue";
import type { MealItem } from "./types";

const normalize = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");

function matches(label: string) {
  return foods.filter((food) =>
    [food.nameTh, food.nameEn, ...food.aliases].some((name) => normalize(name) === label));
}

export function interpret(text: string) {
  const items: MealItem[] = [];
  const unknown: string[] = [];
  const ambiguous: { text: string; foodIds: string[]; servings: number }[] = [];
  const clauses = text.split(/\s+and\s+|และ|กับ|[+\n]/iu)
    .flatMap((clause) => matches(normalize(clause)).length ? [clause] : clause.split(","));

  for (const clause of clauses) {
    const raw = clause.trim();
    if (!raw) continue;
    const label = normalize(raw).replace(/^(?:i (?:had|ate|drank)\s+|(?:ฉัน|ผม)?(?:กิน|ทาน)\s*)/u, "");
    let candidates = matches(label);
    let servings = 1;
    if (!candidates.length) {
      const leading = label.match(/^(-?\d+(?:\.\d+)?)\s*(?:x\s*)?(.+)$/u);
      const trailing = label.match(/^(.+?)\s*(-?\d+(?:\.\d+)?)\s*(?:servings?|จาน|แก้ว|ชาม|ชุด|ที่|ซอง)?$/u);
      if (leading) {
        servings = Number(leading[1]);
        candidates = matches(leading[2]);
      } else if (trailing) {
        servings = Number(trailing[2]);
        candidates = matches(trailing[1].trim());
      }
    }
    if (!candidates.length || !Number.isFinite(servings) || servings <= 0) unknown.push(raw);
    else if (candidates.length > 1) ambiguous.push({ text: raw, foodIds: candidates.map((food) => food.id), servings });
    else items.push({ foodId: candidates[0].id, servings });
  }
  return { items, unknown, ambiguous };
}
