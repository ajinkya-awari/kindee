import { type CSSProperties, type RefObject } from "react";
import { ThaiBouquet } from "./thai-bouquet";
import { useLanguage } from "./language";
import { foodName, servingLabel, sourceNote } from "../lib/i18n";
import { foodById, mealTotals } from "../lib/catalogue";
import { dateOffset } from "../lib/diary";
import { dailyNutrients, focusCopy, nutritionRows } from "../lib/nutrition-focus";
import { hasFirstSwap, loggingStreak } from "../lib/streak";
import { score } from "../lib/scoring";
import { todaysIntake } from "../lib/diary-chat";
import type { DiaryEntry } from "../lib/types";
import { MsgBadge } from "./msg-badge";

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
  const copy = focusCopy[language];
  const items = entries.filter((entry) => entry.date === day && !entry.sample && entry.mode !== "grocery")
    .flatMap((entry) => entry.items);
  const totals = dailyNutrients(items);
  const numbers = new Intl.NumberFormat(language === "th" ? "th-TH" : "en-GB", { maximumFractionDigits: 2 });
  function row(nutrient: typeof nutritionRows[number], focused = false) {
    const { key, unit, kind } = nutrient;
    const value = totals[key];
    const title = nutrient[language];
    const amount = (n: number) => (unit === "mg" ? labels.mg : unit === "kcal" ? labels.energyKcal : labels.grams).replace("{amount}", numbers.format(n));
    const scored = focused && (key === "sodium" || key === "total_sugar");
    const reference = scored && key === "total_sugar" ? 24 : nutrient.reference;
    return <div className="nutrient-row" key={key}>
      <div><strong>{title}</strong><span>{value === null ? copy.unavailable : amount(value)}</span></div>
      {reference && kind && <><small>{scored ? labels.scoreReference.replace("{amount}", amount(reference)) : `${copy[kind]} · ${amount(reference)}`}</small>
        {value !== null && <progress aria-label={title} max={reference} value={Math.min(value, reference)}
          style={{ accentColor: kind === "target" ? "var(--lotus)" : kind === "limit" && value > reference ? "#a63548" : undefined }} />}</>}
    </div>;
  }
  return <section className="card nutrient-focus">
    <h2>{labels.focus}</h2><p><small>{labels.nutritionEstimates}</small></p>
    {nutritionRows.filter(({ key }) => key === "sodium" || key === "total_sugar" || key === "protein").map((nutrient) => row(nutrient, true))}
    <details onToggle={(event) => { if (event.currentTarget.open && items.length) onReview(); }}>
      <summary>{copy.full}</summary>
      {nutritionRows.map((nutrient) => row(nutrient))}
      <p><small>{copy.sugar}</small></p>
      <h3>{labels.sourceDetails}</h3><p><small>{copy.source}</small></p>
      {items.length ? <ul>{items.map((item, index) => {
        const food = foodById.get(item.foodId);
        if (!food) return <li key={index}>{copy.unavailable}</li>;
        return <li key={index}><strong>{foodName(food, language)}</strong><MsgBadge food={food} /> · {numbers.format(item.servings)} × {servingLabel(food.serving, labels)}
          <small>{sourceNote(food, language)}</small></li>;
      })}</ul> : <p>{labels.noMealsDate}</p>}
    </details>
  </section>;
}

export function ConfirmedMeals({ entries, day }: DayProps) {
  const { labels, language } = useLanguage();
  const meals = entries.filter((entry) => entry.date === day && !entry.sample && entry.mode !== "grocery");
  return <section className="card confirmed-meals"><h2>{labels.confirmedMeals}</h2>
    {meals.length ? <ul>{meals.flatMap((meal) => meal.items.map((item, index) => {
      const food = foodById.get(item.foodId)!;
      return <li key={meal.id + "-" + index}><strong>{foodName(food, language)}</strong><MsgBadge food={food} />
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
