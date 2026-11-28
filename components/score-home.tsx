import { useState } from "react";
import { useLanguage } from "./language";
import { mealAmounts } from "../lib/i18n";
import { mealTotals } from "../lib/catalogue";
import { dateOffset } from "../lib/diary";
import { hasFirstSwap, loggingStreak } from "../lib/streak";
import { score } from "../lib/scoring";
import type { DiaryEntry } from "../lib/types";

export function ScoreHome({ entries, today }: { entries: DiaryEntry[]; today: string }) {
  const { language, labels } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const meals = entries.filter((entry) => entry.date === today && !entry.sample);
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

  const date = today ? new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", {
    dateStyle: "full", timeZone: "Asia/Bangkok",
  }).format(new Date(today + "T12:00:00+07:00")) : "";
  return <>
    <div className="hero">
      <div><time dateTime={today}>{date}</time><h1>{labels.diaryTitle}</h1></div>
      <button className="wellness" aria-expanded={expanded} aria-controls="score-details" onClick={() => setExpanded(!expanded)}>
        {labels.wellnessScore}<strong>{todayScore ?? "—"}</strong>{labels.nutrients} <span aria-hidden="true">↗</span>
      </button>
    </div>
    <section className="card stack" hidden={!expanded} id="score-details" aria-labelledby="score-heading">
      <h2 id="score-heading">{labels.scoreTitle}</h2>
      {todayScore !== null && <strong>{todayScore}/100</strong>}
      <p>{meals.length ? labels.provisional : labels.emptyDiary}</p>
      {todayScore !== null && <p>{labels.nutritionEstimates} · {mealAmounts(labels, totals)}</p>}
      <p><span className="chip">{delta === null ? labels.logForComparison : labels.vsYesterday.replace("{delta}", `${delta > 0 ? "+" : ""}${delta}`)}</span></p>
      <dl className="history">
        <div><dt>{labels.yesterday}</dt><dd>{yesterday ?? "—"}</dd></div>
        <div><dt>{labels.lastWeek}</dt><dd>{average(7)}</dd></div>
        <div><dt>{labels.lastMonth}</dt><dd>{average(30)}</dd></div>
      </dl>
      <p className="note">{labels.historyNote}{entries.some((entry) => entry.sample) && ` ${labels.sampleData}`}</p>
    </section>
  </>;
}

export function LoggingProgress({ entries, today }: { entries: DiaryEntry[]; today: string }) {
  const { labels } = useLanguage();
  return <div className="logging-progress">
    <strong>{labels.streakDays.replace("{days}", String(loggingStreak(entries, today)))}</strong>
    {hasFirstSwap(entries) ? <p><span className="chip">{labels.firstSwapEarned}</span></p> : <p>{labels.firstSwapLocked}</p>}
  </div>;
}
