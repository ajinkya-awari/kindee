"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { interpret } from "../lib/interpret";
import type { MealDraft } from "../lib/types";

export function MealEntry({ ask, onConfirm }: { ask: boolean; onConfirm: (draft: MealDraft) => void }) {
  const [text, setText] = useState("");
  const [foodId, setFoodId] = useState("");
  const [draft, setDraft] = useState<MealDraft>();
  const [unknown, setUnknown] = useState<string[]>([]);
  const [ambiguous, setAmbiguous] = useState<ReturnType<typeof interpret>["ambiguous"]>([]);
  const [servings, setServings] = useState<string[]>([]);
  const [error, setError] = useState("");
  const items = draft?.items.map((item, i) => ({ ...item, servings: Number(servings[i]) })) ?? [];
  const valid = items.length > 0 && items.every((item) => Number.isFinite(item.servings) && item.servings > 0);
  const totals = mealTotals(items);

  function match() {
    const result = interpret(text);
    setDraft({ id: crypto.randomUUID(), items: result.items });
    setServings(result.items.map((item) => String(item.servings)));
    setUnknown(result.unknown);
    setAmbiguous(result.ambiguous);
    setError("");
  }

  function addDish(id: string, servings = 1) {
    if (!foodById.has(id)) return;
    setDraft({ id: draft?.id ?? crypto.randomUUID(), items: [...(draft?.items ?? []), { foodId: id, servings }] });
    setServings((previous) => [...previous, String(servings)]);
    setError("");
  }

  return (
    <section aria-labelledby="entry-heading">
      <h2 id="entry-heading">{ask ? "Ask" : "Add a meal"}</h2>
      <form className="card stack" onSubmit={(event) => { event.preventDefault(); match(); }}>
        <label htmlFor="meal-text">{ask ? "What did you eat? / กินอะไรมา" : "Type your meal / พิมพ์มื้ออาหาร"}</label>
        <textarea id="meal-text" value={text} onChange={(event) => setText(event.target.value)}
          placeholder="Pad kra pao and Thai tea" rows={3} />
        <button className="primary" disabled={!text.trim()}>{ask ? "Find dishes" : "Review meal"}</button>
      </form>
      {!ask && <div className="card stack">
        <label htmlFor="dish">Pick a dish / เลือกอาหาร</label>
        <select id="dish" value={foodId} onChange={(event) => setFoodId(event.target.value)}>
          <option value="">Choose a dish</option>
          {foods.map((food) => <option key={food.id} value={food.id}>{food.nameEn} · {food.nameTh}</option>)}
        </select>
        <button disabled={!foodId} onClick={() => { addDish(foodId); setFoodId(""); }}>Add to draft</button>
      </div>}
      {draft && <form className="card stack" onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        try {
          onConfirm({ ...draft, items });
        } catch (error) {
          setError(error instanceof Error ? error.message : "Could not save this meal.");
        }
      }}>
        <h3>Confirm your draft</h3>
        {unknown.length > 0 && <p role="status">Unmatched / ไม่พบ: {unknown.join(", ")}. Excluded from estimates.</p>}
        {ambiguous.map((match, index) => (
          <label key={index}>Choose a match for {match.text}
            <select defaultValue="" onChange={(event) => {
              addDish(event.target.value, match.servings);
              setAmbiguous(ambiguous.filter((_, i) => index !== i));
            }}>
              <option value="" disabled>Choose a dish</option>
              {match.foodIds.map((id) => <option key={id} value={id}>{foodById.get(id)?.nameEn}</option>)}
            </select>
          </label>
        ))}
        {items.length > 0 && <p>Review the servings before saving. The default is one serving.</p>}
        {items.map(({ foodId }, index) => {
          const food = foodById.get(foodId)!;
          return <div className="draft-row" key={index}>
            <div><strong>{food.nameEn}</strong><br /><span lang="th">{food.nameTh}</span><br />{food.serving} · ฿{(food.priceSatang / 100).toFixed(2)} estimated</div>
            <label>Servings
              <input aria-label={`Servings for ${food.nameEn}`} type="number" min="0.01" step="any" required value={servings[index]}
                onChange={(event) => setServings(servings.map((value, i) => i === index ? event.target.value : value))} />
            </label>
            <button type="button" onClick={() => {
              setDraft({ ...draft, items: draft.items.filter((_, i) => index !== i) });
              setServings(servings.filter((_, i) => index !== i));
            }}>Remove</button>
          </div>;
        })}
        {valid && <p>Meal estimates · {Math.round(totals.sodiumMg)} mg sodium · {Number(totals.sugarG.toFixed(2))} g sugar · {Math.round(totals.kcal)} kcal</p>}
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={!valid || ambiguous.length > 0}>Confirm meal</button>
      </form>}
    </section>
  );
}
