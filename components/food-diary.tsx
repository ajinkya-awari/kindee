import { useState } from "react";
import { CatalogueBrowser } from "./catalogue-browser";
import { DiaryChat, type Review } from "./diary-chat";
import { LoggingProgress } from "./score-home";
import { SwapCard } from "./swap-card";
import { MarketBoat } from "./dashboard-art";
import { useLanguage } from "./language";
import { consumedEntries } from "../lib/diary";
import { todaysIntake, type DiaryMode } from "../lib/diary-chat";
import { foodById } from "../lib/catalogue";
import { foodName, servingLabel } from "../lib/i18n";
import type { DiaryEntry, MealItem } from "../lib/types";
import { MsgBadge } from "./msg-badge";

export function FoodDiary({ entries, today, onPreview, onReview }: {
  entries: DiaryEntry[]; today: string;
  onPreview: (id: string, item: MealItem) => void; onReview: (review: Review) => void;
}) {
  const { language, labels } = useLanguage();
  const [mode, setMode] = useState<DiaryMode>("meal");
  const meals = consumedEntries(entries);
  const visibleEntries = entries.filter((entry) => entry.date === today && !entry.sample && (entry.mode ?? "meal") === mode);
  const todayMeals = meals.filter((entry) => entry.date === today && !entry.sample);
  return <div className="food-view">
    <h1 className="view-title">{labels.diaryTitle}</h1>
    <div className="mode-switch" role="group" aria-label={labels.diaryTitle}>
      {(["meal", "grocery"] as const).map((value) => <button key={value} aria-pressed={mode === value}
        onClick={() => setMode(value)}><MarketBoat grocery={value === "grocery"} />{value === "meal" ? labels.meals : labels.groceries}</button>)}
    </div>
    <DiaryChat mode={mode} confirmed={new Map(entries.map((entry) => [entry.id, entry.items]))} today={todaysIntake(entries, today)} onPreview={onPreview} onReview={onReview} />
    <CatalogueBrowser key={mode} mode={mode} onReview={onReview} />
    <section className="card entries"><h2>{labels.todayEntries}</h2>
      {visibleEntries.length ? <ul>{visibleEntries.toReversed().flatMap((entry) => entry.items.map((item, index) => {
        const food = foodById.get(item.foodId)!;
        return <li key={`${entry.id}-${index}`}><strong>{foodName(food, language)}</strong><MsgBadge food={food} />
          <small>{item.servings} × {servingLabel(food.serving, labels)}</small></li>;
      }))}</ul> : <p>{labels.confirmedHere}</p>}
      {mode === "meal" && todayMeals.length > 0 && <details className="entry-swaps">
        <summary>{labels.swapIdeas}</summary>
        <SwapCard showHeading={false} items={todayMeals.flatMap((meal) => meal.items)} onPreview={(source) => {
          const meal = todayMeals.find((entry) => entry.items.some((item) => item.foodId === source.foodId && item.servings === source.servings));
          if (meal) onPreview(meal.id, source);
        }} />
      </details>}
      <LoggingProgress entries={meals} today={today} />
    </section>
  </div>;
}
