export type Nutrients = { sodiumMg: number; sugarG: number };

export type Food = Nutrients & {
  msg?: boolean; // MSG listed on the label (Sankalpa's catalogue flag) — informational only
  id: string;
  nameTh: string;
  nameEn: string;
  aliases: string[];
  category: string;
  family: string;
  serving: string;
  servingSize: number;
  priceSatang: number;
  kcal: number;
  source: string;
};

export type MealItem = { foodId: string; servings: number };
export type MealDraft = { id: string; items: MealItem[]; mode?: "grocery" };
export type DiaryEntry = MealDraft & { date: string; sample?: true; demoProfile?: "healthy"; firstSwapPreview?: true };
