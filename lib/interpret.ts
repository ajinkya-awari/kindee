import { foods } from "./catalogue";
import type { MealItem } from "./types";

function normalize(value: string) {
  return value.normalize("NFKC").trim().toLowerCase()
    .replace(/[๐-๙]/g, (digit) => String(digit.charCodeAt(0) - "๐".charCodeAt(0)))
    .replace(/([a-z])-(?=[a-z])/g, "$1 ")
    .replace(/\s+/g, " ");
}

const idsByAlias = new Map<string, string[]>();
for (const food of foods) {
  const aliases = new Set([food.nameTh, food.nameEn, ...food.aliases].map(normalize));
  for (const alias of aliases) {
    const ids = idsByAlias.get(alias) ?? [];
    ids.push(food.id);
    idsByAlias.set(alias, ids);
  }
}
const longestFirst = [...idsByAlias.entries()].sort(([a], [b]) => b.length - a.length);
const thaiNumbers = ["หนึ่ง", "สอง", "สาม", "สี่", "ห้า", "หก", "เจ็ด", "แปด", "เก้า", "สิบ"];

function parseQuantity(text: string) {
  const number = text.trim().replace(/\s*(?:แก้ว|จาน|ชาม|ถ้วย|ห่อ|ซอง|ชุด|ที่|servings?)$/u, "");
  const index = thaiNumbers.indexOf(number);
  if (index >= 0) return index + 1;
  if (!/^\d+(?:\.\d+)?$/.test(number)) return undefined;
  const value = Number(number);
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function matchOrder(raw: string) {
  const label = normalize(raw)
    .replace(/^(?:i (?:had|ate|drank)\s+|(?:ฉัน|ผม)?(?:(?:ขอ|เอา|กิน|ทาน)\s*)+)/u, "")
    .replace(/(?:\s*(?:หน่อย|ครับ|ค่ะ|จ้า))+$/u, "");
  for (const [alias, ids] of longestFirst) {
    if (label === alias) return { ids, servings: 1 };
    let quantity: string;
    if (label.startsWith(alias)) quantity = label.slice(alias.length);
    else if (label.endsWith(alias)) quantity = label.slice(0, -alias.length).trimEnd().replace(/x$/, "");
    else continue;

    // Accept a shorter alias only when the entire remainder describes a quantity.
    const servings = parseQuantity(quantity);
    if (servings !== undefined) return { ids, servings };
  }
}

export function interpret(text: string) {
  const items: MealItem[] = [];
  const unknown: string[] = [];
  const ambiguous: { text: string; foodIds: string[]; servings: number }[] = [];

  function record(raw: string, match: ReturnType<typeof matchOrder>) {
    if (!match) unknown.push(raw);
    else if (match.ids.length > 1) ambiguous.push({ text: raw, foodIds: match.ids, servings: match.servings });
    else items.push({ foodId: match.ids[0], servings: match.servings });
  }

  for (const raw of text.split(/\s+and\s+|และ|กับ|[+\n]/iu).map((part) => part.trim()).filter(Boolean)) {
    const match = matchOrder(raw);
    if (match || !raw.includes(",")) record(raw, match);
    else {
      for (const part of raw.split(",").map((piece) => piece.trim()).filter(Boolean)) {
        record(part, matchOrder(part));
      }
    }
  }
  return { items, unknown, ambiguous };
}
