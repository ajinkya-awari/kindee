import { PilotSignup } from "./pilot-signup";
import { mealTotals, foodById } from "../lib/catalogue";
import { dateOffset } from "../lib/diary";
import { score } from "../lib/scoring";
import type { DiaryEntry } from "../lib/types";

export function ScoreHome({ entries, today, onAdd }: { entries: DiaryEntry[]; today: string; onAdd: () => void }) {
  const meals = entries.filter((entry) => entry.date === today);
  const totals = mealTotals(meals.flatMap((meal) => meal.items));
  const todayScore = meals.length ? score(totals) : null;
  const history = new Map<string, number>();
  for (const date of new Set(entries.map((entry) => entry.date))) {
    if (date < today) history.set(date, score(mealTotals(entries.filter((entry) => entry.date === date).flatMap((entry) => entry.items))));
  }
  const yesterday = today ? history.get(dateOffset(today, -1)) : undefined;
  const delta = todayScore !== null && yesterday !== undefined ? todayScore - yesterday : null;

  function average(days: number) {
    if (!today) return "—";
    const from = dateOffset(today, -days);
    const scores = [...history].filter(([date]) => date >= from).map(([, value]) => value);
    return scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : "—";
  }

  return <section aria-labelledby="score-heading">
    <div className="hero card">
      <h2 id="score-heading">Daily Sodium &amp; Sugar Score</h2>
      <p>Today · <span lang="th">วันนี้</span></p>
      <div className="score">{todayScore ?? "—"}<span>/100</span></div>
      <span className="chip">{delta === null ? "Log a meal for today’s comparison" : `${delta > 0 ? "+" : ""}${delta} vs yesterday`}</span>
      <p>{meals.length ? "Provisional for today" : "Your diary is empty today."}</p>
      <button className="primary" onClick={onAdd}>Add a meal</button>
    </div>
    <dl className="history card">
      <div><dt>Yesterday</dt><dd>{yesterday ?? "—"}</dd></div>
      <div><dt>Last week</dt><dd>{average(7)}</dd></div>
      <div><dt>Last month</dt><dd>{average(30)}</dd></div>
    </dl>
    <p className="note">History averages use logged days only.{entries.some((entry) => entry.sample) && " Includes sample data."}</p>
    <PilotSignup source="app" />
    {meals.length > 0 && <div className="card">
      <h3>Today’s meals</h3>
      <p>Nutrition estimates · {Math.round(totals.sodiumMg)} mg sodium · {Number(totals.sugarG.toFixed(2))} g sugar · {Math.round(totals.kcal)} kcal</p>
      <ul>{meals.flatMap((meal) => meal.items.map((item, index) => {
        const food = foodById.get(item.foodId);
        return food && <li key={`${meal.id}-${index}`}>{food.nameEn} · <span lang="th">{food.nameTh}</span> × {item.servings}</li>;
      }))}</ul>
    </div>}
  </section>;
}
