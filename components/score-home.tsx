import { useLanguage } from "./language";
import { foodName, mealAmounts } from "../lib/i18n";
import { PilotSignup } from "./pilot-signup";
import { mealTotals, foodById } from "../lib/catalogue";
import { dateOffset } from "../lib/diary";
import { score } from "../lib/scoring";
import type { DiaryEntry } from "../lib/types";

export function ScoreHome({ entries, today, onAdd }: { entries: DiaryEntry[]; today: string; onAdd: () => void }) {
  const { language, labels } = useLanguage();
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
      <h2 id="score-heading">{labels.scoreTitle}</h2>
      <p>{labels.today}</p>
      <div className="score">{todayScore ?? "—"}<span>/100</span></div>
      <span className="chip">{delta === null ? labels.logForComparison : labels.vsYesterday.replace("{delta}", `${delta > 0 ? "+" : ""}${delta}`)}</span>
      <p>{meals.length ? labels.provisional : labels.emptyDiary}</p>
      <button className="primary" onClick={onAdd}>{labels.addAMeal}</button>
    </div>
    <dl className="history card">
      <div><dt>{labels.yesterday}</dt><dd>{yesterday ?? "—"}</dd></div>
      <div><dt>{labels.lastWeek}</dt><dd>{average(7)}</dd></div>
      <div><dt>{labels.lastMonth}</dt><dd>{average(30)}</dd></div>
    </dl>
    <p className="note">{labels.historyNote}{entries.some((entry) => entry.sample) && ` ${labels.sampleData}`}</p>
    <PilotSignup source="app" />
    {meals.length > 0 && <div className="card">
      <h3>{labels.todayMeals}</h3>
      <p>{labels.nutritionEstimates} · {mealAmounts(labels, totals)}</p>
      <ul>{meals.flatMap((meal) => meal.items.map((item, index) => {
        const food = foodById.get(item.foodId);
        return food && <li key={`${meal.id}-${index}`}>{foodName(food, language)} × {item.servings}</li>;
      }))}</ul>
    </div>}
  </section>;
}
