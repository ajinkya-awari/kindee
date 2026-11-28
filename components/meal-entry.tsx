"use client";

import { useState } from "react";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { foodName, mealAmounts, servingLabel, dictionary } from "../lib/i18n";
import { useLanguage } from "./language";
import { interpret } from "../lib/interpret";
import type { MealDraft } from "../lib/types";

export function MealEntry({ ask, onConfirm }: { ask: boolean; onConfirm: (draft: MealDraft) => void }) {
  const { language, labels } = useLanguage();
  const [text, setText] = useState("");
  const [foodId, setFoodId] = useState("");
  const [draft, setDraft] = useState<MealDraft>();
  const [unknown, setUnknown] = useState<string[]>([]);
  const [ambiguous, setAmbiguous] = useState<ReturnType<typeof interpret>["ambiguous"]>([]);
  const [servings, setServings] = useState<string[]>([]);
  const [error, setError] = useState<"invalidMeal" | "saveError">();
  const items = draft?.items.map((item, i) => ({ ...item, servings: Number(servings[i]) })) ?? [];
  const valid = items.length > 0 && items.every((item) => Number.isFinite(item.servings) && item.servings > 0);
  const totals = mealTotals(items);

  function match() {
    const result = interpret(text);
    setDraft({ id: crypto.randomUUID(), items: result.items });
    setServings(result.items.map((item) => String(item.servings)));
    setUnknown(result.unknown);
    setAmbiguous(result.ambiguous);
    setError(undefined);
  }

  function addDish(id: string, servings = 1) {
    if (!foodById.has(id)) return;
    setDraft({ id: draft?.id ?? crypto.randomUUID(), items: [...(draft?.items ?? []), { foodId: id, servings }] });
    setServings((previous) => [...previous, String(servings)]);
    setError(undefined);
  }

  return (
    <section aria-labelledby="entry-heading">
      <h2 id="entry-heading">{ask ? labels.ask : labels.addAMeal}</h2>
      <form className="card stack" onSubmit={(event) => { event.preventDefault(); match(); }}>
        <label htmlFor="meal-text">{ask ? labels.whatDidYouEat : labels.typeMeal}</label>
        <textarea id="meal-text" value={text} onChange={(event) => setText(event.target.value)}
          placeholder={labels.mealPlaceholder} rows={3} />
        <button className="primary" disabled={!text.trim()}>{ask ? labels.findDishes : labels.reviewMeal}</button>
      </form>
      {!ask && <div className="card stack">
        <label htmlFor="dish">{labels.pickDish}</label>
        <select id="dish" value={foodId} onChange={(event) => setFoodId(event.target.value)}>
          <option value="">{labels.chooseDish}</option>
          {foods.map((food) => <option key={food.id} value={food.id}>{foodName(food, language)}</option>)}
        </select>
        <button disabled={!foodId} onClick={() => { addDish(foodId); setFoodId(""); }}>{labels.addToDraft}</button>
      </div>}
      {draft && <form className="card stack" onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        try {
          onConfirm({ ...draft, items });
        } catch (error) {
          setError(error instanceof Error && error.message === dictionary.en.invalidMeal ? "invalidMeal" : "saveError");
        }
      }}>
        <h3>{labels.confirmDraft}</h3>
        {unknown.length > 0 && <p role="status">{labels.unmatched.replace("{items}", () => unknown.join(", "))}</p>}
        {ambiguous.map((match, index) => (
          <label key={index}>{labels.chooseMatch.replace("{dish}", () => match.text)}
            <select defaultValue="" onChange={(event) => {
              addDish(event.target.value, match.servings);
              setAmbiguous(ambiguous.filter((_, i) => index !== i));
            }}>
              <option value="" disabled>{labels.chooseDish}</option>
              {match.foodIds.map((id) => <option key={id} value={id}>{foodName(foodById.get(id)!, language)}</option>)}
            </select>
          </label>
        ))}
        {items.length > 0 && <p>{labels.reviewServings}</p>}
        {items.map(({ foodId }, index) => {
          const food = foodById.get(foodId)!;
          return <div className="draft-row" key={index}>
            <div><strong>{foodName(food, language)}</strong><br />{servingLabel(food.serving, labels)} · ฿{(food.priceSatang / 100).toFixed(2)} {labels.estimated}</div>
            <label>{labels.servings}
              <input aria-label={labels.servingsFor.replace("{dish}", () => foodName(food, language))} type="number" min="0.01" step="any" required value={servings[index]}
                onChange={(event) => setServings(servings.map((value, i) => i === index ? event.target.value : value))} />
            </label>
            <button type="button" onClick={() => {
              setDraft({ ...draft, items: draft.items.filter((_, i) => index !== i) });
              setServings(servings.filter((_, i) => index !== i));
            }}>{labels.remove}</button>
          </div>;
        })}
        {valid && <p>{labels.mealEstimates} · {mealAmounts(labels, totals)}</p>}
        {error && <p role="alert">{labels[error]}</p>}
        <button className="primary" disabled={!valid || ambiguous.length > 0}>{labels.confirmMeal}</button>
      </form>}
    </section>
  );
}
