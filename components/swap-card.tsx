"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { foodName, nutrientAmounts, nutrientReductionLabel, type Labels } from "../lib/i18n";
import { useLanguage } from "./language";
import { PRICE_CAP_PERCENT, rankSwaps } from "../lib/swaps";
import type { MealItem } from "../lib/types";
import { MsgBadge } from "./msg-badge";

function baht(satang: number) {
  return `฿${(satang / 100).toFixed(2)}`;
}

type Swap = ReturnType<typeof rankSwaps>[number];

function optionKey(swap: Swap) {
  return `${swap.original.id}:${swap.food.id}:${swap.servings}`;
}

function portionReduction(perServing: number, servings: number) {
  const amount = perServing * servings;
  return Number(amount > 0 && amount < 0.01 ? amount.toPrecision(1) : amount.toFixed(2));
}

type ScoreScope = "day" | "items";

export function projectionLabel(labels: Labels, scope: ScoreScope) {
  return scope === "items" ? labels.projectedItems : labels.projectedScore;
}

/** Best eligible swap for each distinct logged food (duplicates merged by summed servings). */
export function bestSwapsPerItem(items: MealItem[], maxPriceSatang?: number): Swap[] {
  const totals = mealTotals(items);
  const merged = new Map<string, number>();
  for (const { foodId, servings } of items) merged.set(foodId, (merged.get(foodId) ?? 0) + servings);
  return [...merged].flatMap(([foodId, servings]) => {
    const original = foodById.get(foodId);
    if (!original) return [];
    const best = rankSwaps(original, servings, totals, foods)
      .find((swap) => maxPriceSatang === undefined || swap.food.priceSatang * swap.servings <= maxPriceSatang);
    return best ? [best] : [];
  }).sort((a, b) => b.gainPerBaht - a.gainPerBaht);
}

export function SwapCard({ items, scope = "day", onPreview, showHeading = true, maxPriceSatang }: {
  items: MealItem[]; scope?: ScoreScope; onPreview?: (source: MealItem) => void; showHeading?: boolean;
  maxPriceSatang?: number;
}) {
  const { language, labels } = useLanguage();
  const [selected, setSelected] = useState<string | null>(null);
  const [badgeSaveError, setBadgeSaveError] = useState(false);
  const top = bestSwapsPerItem(items, maxPriceSatang);

  return <section aria-label={labels.swapIdeas}>
    {showHeading && <h2>{labels.swapIdeas}</h2>}
    {top.length > 0 && <p className="note">{labels.previewHint}</p>}
    {top.length === 0 ? <p className="card">{items.length ? labels.noEligibleSwap.replace("{cap}", String(PRICE_CAP_PERCENT)) : labels.needMealForSwaps}</p> : top.map((swap) => {
      const key = optionKey(swap);
      const preview = selected === key;
      const sodiumReduction = portionReduction(swap.original.sodiumMg - swap.food.sodiumMg, swap.servings);
      const sugarReduction = portionReduction(swap.original.sugarG - swap.food.sugarG, swap.servings);
      const benefit = swap.gain === 0
        ? nutrientReductionLabel(labels, sodiumReduction, sugarReduction)
        : labels.scoreGain.replace("{gain}", String(swap.gain));
      return <div key={key} className="card stack swap-group">
        <h3 className="swap-original">{foodName(swap.original, language)}</h3>
        <p>{swap.servings !== 1 ? `${Number(swap.servings.toFixed(2))} × ` : ""}{baht(swap.original.priceSatang * swap.servings)}</p>
        <div><span className="chip">{labels.swapIdea}</span></div>
        <h3>{foodName(swap.food, language)}<MsgBadge food={swap.food} /></h3>
        <p>{baht(swap.food.priceSatang * swap.servings)} · {swap.percent >= 0 ? "+" : ""}{Number(swap.percent.toFixed(2))}% · {labels.estimatedPrice}</p>
        <div><span className="chip">{benefit}</span></div>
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
          <p>{labels.estimatedReduction} · {nutrientAmounts(labels, sodiumReduction, sugarReduction)}</p>
          <p>{labels.diaryUnchanged}</p>
          {badgeSaveError && <p>{labels.badgeSaveError}</p>}
        </div>}
      </div>;
    })}
  </section>;
}
