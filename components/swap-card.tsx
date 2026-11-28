"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { PRICE_CAP_PERCENT, rankSwaps } from "../lib/swaps";
import type { MealItem } from "../lib/types";

function baht(satang: number) {
  return `฿${(satang / 100).toFixed(2)}`;
}

export function SwapCard({ items }: { items: MealItem[] }) {
  const [preview, setPreview] = useState(false);
  const totals = mealTotals(items);
  const best = items.flatMap(({ foodId, servings }) => {
    const original = foodById.get(foodId);
    return original ? rankSwaps(original, servings, totals, foods) : [];
  }).sort((a, b) => b.gainPerBaht - a.gainPerBaht)[0];

  return <section aria-labelledby="swap-heading">
    <h2 id="swap-heading">Swap ideas</h2>
    {!best ? <p className="card">{items.length ? `No equivalent-serving swap within the ${PRICE_CAP_PERCENT}% price cap.` : "Confirm a meal to see available swaps."}</p> :
      <div className="card stack">
        <p>{best.original.nameEn} · {baht(best.original.priceSatang * best.servings)}</p>
        <div><span className="chip">Swap idea</span></div>
        <h3>{best.food.nameEn} <span lang="th">{best.food.nameTh}</span></h3>
        <p>{baht(best.food.priceSatang * best.servings)} · {best.percent >= 0 ? "+" : ""}{Number(best.percent.toFixed(2))}% · estimated price</p>
        <div><span className="chip">+{best.gain} to your score</span></div>
        <button className="primary" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? "Close preview" : "Swap it"}</button>
        {preview && <div className="preview" role="status">
          <h3>Swap preview</h3>
          <p>Projected daily score · {best.projected}/100</p>
          <p>Estimated reduction · {Number(((best.original.sodiumMg - best.food.sodiumMg) * best.servings).toFixed(2))} mg sodium · {Number(((best.original.sugarG - best.food.sugarG) * best.servings).toFixed(2))} g sugar</p>
          <p>Your diary still shows the meal you logged.</p>
        </div>}
      </div>}
  </section>;
}
