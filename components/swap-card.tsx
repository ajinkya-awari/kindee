"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { foodName, nutrientAmounts, type Labels } from "../lib/i18n";
import { useLanguage } from "./language";
import { PRICE_CAP_PERCENT, rankSwaps } from "../lib/swaps";
import type { MealItem } from "../lib/types";

function baht(satang: number) {
  return `฿${(satang / 100).toFixed(2)}`;
}

type Swap = ReturnType<typeof rankSwaps>[number];

function optionKey(swap: Swap) {
  return `${swap.original.id}:${swap.food.id}:${swap.servings}`;
}

type ScoreScope = "day" | "items";

export function projectionLabel(labels: Labels, scope: ScoreScope) {
  return scope === "items" ? labels.projectedItems : labels.projectedScore;
}

export function SwapCard({ items, scope = "day", onPreview }: { items: MealItem[]; scope?: ScoreScope; onPreview?: (source: MealItem) => void }) {
  const { language, labels } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);
  const [badgeSaveError, setBadgeSaveError] = useState(false);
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
    <h2 id="swap-heading">{labels.swapIdeas}</h2>
    {top.length > 0 && <p className="note">{labels.previewHint}</p>}
    {top.length === 0 ? <p className="card">{items.length ? labels.noEligibleSwap.replace("{cap}", String(PRICE_CAP_PERCENT)) : labels.needMealForSwaps}</p> : top.map((swap) => {
      const key = optionKey(swap);
      const preview = selected === key;
      return <div key={key} className="card stack">
        <p>{foodName(swap.original, language)} · {baht(swap.original.priceSatang * swap.servings)}</p>
        <div><span className="chip">{labels.swapIdea}</span></div>
        <h3>{foodName(swap.food, language)}</h3>
        <p>{baht(swap.food.priceSatang * swap.servings)} · {swap.percent >= 0 ? "+" : ""}{Number(swap.percent.toFixed(2))}% · {labels.estimatedPrice}</p>
        <div><span className="chip">{labels.scoreGain.replace("{gain}", String(swap.gain))}</span></div>
        <button className="primary" aria-expanded={preview} onClick={() => {
          setSelected(preview ? null : key);
          setBadgeSaveError(false);
          if (!preview) {
            try {
              onPreview?.({ foodId: swap.original.id, servings: swap.servings });
            } catch {
              setBadgeSaveError(true);
            }
          }
        }}>{preview ? labels.closePreview : labels.swapIt}</button>
        {preview && <div className="preview" role="status">
          <h3>{labels.swapPreview}</h3>
          <p>{projectionLabel(labels, scope)} · {swap.projected}/100</p>
          <p>{labels.estimatedReduction} · {nutrientAmounts(labels,
            Number(((swap.original.sodiumMg - swap.food.sodiumMg) * swap.servings).toFixed(2)),
            Number(((swap.original.sugarG - swap.food.sugarG) * swap.servings).toFixed(2)))}</p>
          <p>{labels.diaryUnchanged}</p>
          {badgeSaveError && <p>{labels.badgeSaveError}</p>}
        </div>}
      </div>;
    })}
  </section>;
}
