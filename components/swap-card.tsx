"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { PRICE_CAP_PERCENT, rankSwaps } from "../lib/swaps";
import type { MealItem } from "../lib/types";

function baht(satang: number) {
  return `฿${(satang / 100).toFixed(2)}`;
}

type Swap = ReturnType<typeof rankSwaps>[number];

function optionKey(swap: Swap) {
  return `${swap.original.id}:${swap.food.id}:${swap.servings}`;
}

export function SwapCard({ items }: { items: MealItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const totals = mealTotals(items);
  const ranked = items.flatMap(({ foodId, servings }) => {
    const original = foodById.get(foodId);
    return original ? rankSwaps(original, servings, totals, foods) : [];
  }).sort((a, b) => b.gainPerBaht - a.gainPerBaht);

  const top: Swap[] = [];
  for (const swap of ranked) {
    if (top.every((other) => optionKey(other) !== optionKey(swap))) top.push(swap);
    if (top.length === 2) break;
  }

  return <section aria-labelledby="swap-heading">
    <h2 id="swap-heading">Swap ideas</h2>
    {top.length === 0 ? <p className="card">{items.length ? `No equivalent-serving swap within the ${PRICE_CAP_PERCENT}% price cap.` : "Confirm a meal to see available swaps."}</p> : top.map((swap) => {
      const key = optionKey(swap);
      const preview = selected === key;
      return <div key={key} className="card stack">
        <p>{swap.original.nameEn} · {baht(swap.original.priceSatang * swap.servings)}</p>
        <div><span className="chip">Swap idea</span></div>
        <h3>{swap.food.nameEn} <span lang="th">{swap.food.nameTh}</span></h3>
        <p>{baht(swap.food.priceSatang * swap.servings)} · {swap.percent >= 0 ? "+" : ""}{Number(swap.percent.toFixed(2))}% · estimated price</p>
        <div><span className="chip">+{swap.gain} to your score</span></div>
        <button className="primary" aria-expanded={preview} onClick={() => setSelected(preview ? null : key)}>{preview ? "Close preview" : "Swap it"}</button>
        {preview && <div className="preview" role="status">
          <h3>Swap preview</h3>
          <p>Projected daily score · {swap.projected}/100</p>
          <p>Estimated reduction · {Number(((swap.original.sodiumMg - swap.food.sodiumMg) * swap.servings).toFixed(2))} mg sodium · {Number(((swap.original.sugarG - swap.food.sugarG) * swap.servings).toFixed(2))} g sugar</p>
          <p>Your diary still shows the meal you logged.</p>
        </div>}
      </div>;
    })}
  </section>;
}
