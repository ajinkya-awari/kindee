import { type CSSProperties, type RefObject } from "react";
import { ThaiBouquet } from "./thai-bouquet";
import { useLanguage } from "./language";
import { foodName, servingLabel, sourceNote } from "../lib/i18n";
import { foodById, mealTotals } from "../lib/catalogue";
import { dateOffset } from "../lib/diary";
import { hasFirstSwap, loggingStreak } from "../lib/streak";
import { score } from "../lib/scoring";
import { todaysIntake } from "../lib/diary-chat";
import type { DiaryEntry } from "../lib/types";

type DayProps = { entries: DiaryEntry[]; day: string };

export function ScoreCard({ entries, day, title, home = false, previousHomeScoreRef }: DayProps & { title: string; home?: boolean; previousHomeScoreRef?: RefObject<number | null> }) {
  const { labels } = useLanguage();
  const intake = todaysIntake(entries, day);
  const points = intake ? score(intake) : null;
  return <section className="card dashboard-score">
    <div>
      <small>{title} · {points === null ? labels.noScore : labels.scoreProvisional}</small>
      <h2>{labels.scoreTitle}</h2>
    </div>
    {home ? <div className="bouquet-display" role={points === null ? undefined : "meter"} aria-label={points === null ? undefined : labels.scoreTitle}
      aria-valuemin={points === null ? undefined : 0} aria-valuemax={points === null ? undefined : 100} aria-valuenow={points ?? undefined}>
      <ThaiBouquet score={points} previousHomeScoreRef={previousHomeScoreRef} /><div className="bouquet-score">{points ?? "—"}<small>/100</small></div>
    </div> : <div className="score-ring" style={{ "--score": `${points ?? 0}%` } as CSSProperties}>
      <span>{points ?? "—"}<small>/100</small></span>
    </div>}
    {home ? <>{points === null && <a href="#food">{labels.bouquetLog}</a>}
      <details className="score-basis"><summary>{labels.howScoringWorks}</summary><p>{labels.scoreBasis} {labels.bouquetMeaning}</p></details>
    </> : <p className="score-basis">{labels.scoreBasis}</p>}
  </section>;
}

export function NutritionFocus({ entries, day, onReview }: DayProps & { onReview: () => void }) {
  const { labels, language } = useLanguage();
  const totals = todaysIntake(entries, day);
  const items = entries.filter((entry) => entry.date === day && !entry.sample && entry.mode !== "grocery")
    .flatMap((entry) => entry.items);
  const format = (value: number) => value.toLocaleString(language === "th" ? "th-TH" : "en-GB", { maximumFractionDigits: 2 });
  const nutrients = [
    { title: labels.sodium, unit: labels.mg, value: totals?.sodiumMg, reference: 2000 },
    { title: labels.totalSugar, unit: labels.grams, value: totals?.sugarG, reference: 24 },
  ];
  return <section className="card nutrient-focus">
    <h2>{labels.focus}</h2>
    {nutrients.map(({ title, unit, value, reference }) => <div className="nutrient-row" key={title}>
      <div><strong>{title}</strong><span>{value === undefined ? "—" : unit.replace("{amount}", format(value))}</span></div>
      <small>{labels.scoreReference.replace("{amount}", unit.replace("{amount}", format(reference)))}</small>
      <progress aria-label={title} max={reference} value={Math.min(value ?? 0, reference)} />
    </div>)}
    <details onToggle={(event) => { if (event.currentTarget.open && items.length) onReview(); }}>
      <summary>{labels.sourceDetails}</summary>
      {totals ? <><p>{labels.nutritionEstimates} · {labels.energyKcal.replace("{amount}", format(totals.kcal))}</p>
        <ul>{items.map((item, index) => {
          const food = foodById.get(item.foodId)!;
          return <li key={index}><strong>{foodName(food, language)}</strong> · {item.servings} × {servingLabel(food.serving, labels)}
            <small>{sourceNote(food, language)}</small></li>;
        })}</ul></> : <p>{labels.noMealsDate}</p>}
    </details>
  </section>;
}

export function ConfirmedMeals({ entries, day }: DayProps) {
  const { labels, language } = useLanguage();
  const meals = entries.filter((entry) => entry.date === day && !entry.sample && entry.mode !== "grocery");
  return <section className="card confirmed-meals"><h2>{labels.confirmedMeals}</h2>
    {meals.length ? <ul>{meals.flatMap((meal) => meal.items.map((item, index) => {
      const food = foodById.get(item.foodId)!;
      return <li key={meal.id + "-" + index}><strong>{foodName(food, language)}</strong>
        <small>{item.servings} × {servingLabel(food.serving, labels)}</small></li>;
    }))}</ul> : <p>{labels.noMealsDate}</p>}
  </section>;
}

export function ScoreHistory({ entries, day }: DayProps) {
  const { labels } = useLanguage();
  const real = entries.filter((entry) => !entry.sample && entry.mode !== "grocery");
  const sample = entries.filter((entry) => entry.sample && entry.mode !== "grocery");
  const realDates = new Set(real.map((entry) => entry.date));
  const historyEntries = [...real, ...sample.filter((entry) => !realDates.has(entry.date))];
  const history = new Map<string, number>();
  for (const date of new Set(historyEntries.map((entry) => entry.date))) {
    if (day && date < day) {
      history.set(date, score(mealTotals(historyEntries.filter((entry) => entry.date === date).flatMap((entry) => entry.items))));
    }
  }
  function average(days: number) {
    if (!day) return "—";
    const start = dateOffset(day, -days);
    const values = [...history].filter(([date]) => date >= start).map(([, value]) => value);
    return values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : "—";
  }
  const yesterday = day ? dateOffset(day, -1) : "";
  const yesterdayScore = history.get(yesterday);
  const totals = todaysIntake(real, day);
  const delta = totals && yesterdayScore !== undefined ? score(totals) - yesterdayScore : null;
  const hasSample = historyEntries.some((entry) => entry.sample && day && entry.date < day && entry.date >= dateOffset(day, -30));
  return <section className="card score-history">
    <h2>{labels.scoreHistory}</h2>
    <dl className="history">{[[labels.yesterday, yesterdayScore ?? "—"], [labels.lastWeek, average(7)], [labels.lastMonth, average(30)]].map(([title, value]) =>
      <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
    {delta !== null && <p><span className="chip">{labels.vsYesterday.replace("{delta}", `${delta > 0 ? "+" : ""}${delta}`)}</span>
      {!realDates.has(yesterday) && <small> {labels.sampleYesterday}</small>}</p>}
    <small>{labels.historyNote}{hasSample && ` ${labels.sampleData}`}</small>
  </section>;
}

export function LoggingProgress({ entries, today }: { entries: DiaryEntry[]; today: string }) {
  const { labels } = useLanguage();
  return <div className="logging-progress">
    <strong>{labels.streakDays.replace("{days}", String(loggingStreak(entries, today)))}</strong>
    {hasFirstSwap(entries) ? <p><span className="chip">{labels.firstSwapEarned}</span></p> : <p>{labels.firstSwapLocked}</p>}
  </div>;
}
