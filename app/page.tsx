"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CatalogueBrowser } from "../components/catalogue-browser";
import { DiaryChat, type Review } from "../components/diary-chat";
import { BrandHeader, useLanguage } from "../components/language";
import { MealEntry } from "../components/meal-entry";
import Link from "next/link";
import { LoggingProgress, ScoreHome } from "../components/score-home";
import { SwapCard } from "../components/swap-card";
import { sampleDiary } from "../data/sample-diary";
import { todaysIntake, type DiaryMode } from "../lib/diary-chat";
import { foodById } from "../lib/catalogue";
import { bangkokDate, confirmDraft, consumedEntries, readDiary, recordSwapPreview } from "../lib/diary";
import { foodName, servingLabel } from "../lib/i18n";
import type { DiaryEntry, MealDraft, MealItem } from "../lib/types";

const subscribe = () => () => {};
const getClient = () => true;
const getServer = () => false;

function browserDiary() {
  try {
    return readDiary(window.localStorage);
  } catch {
    return [];
  }
}

function ReviewDialog({ review, onClose, onConfirm }: {
  review: Review; onClose: () => void; onConfirm: (draft: MealDraft) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const { labels } = useLanguage();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="entry-heading" onCancel={onClose}>
    <button type="button" className="close" onClick={onClose}>{labels.close}</button>
    <MealEntry review={review} onConfirm={onConfirm} />
  </dialog>;
}

export default function Home() {
  const { labels, language } = useLanguage();
  const [saved, setSaved] = useState<DiaryEntry[]>();
  const [mode, setMode] = useState<DiaryMode>("meal");
  const [review, setReview] = useState<Review>();
  const client = useSyncExternalStore(subscribe, getClient, getServer);
  const today = client ? bangkokDate() : "";
  const entries = saved ?? (client ? browserDiary() : []);
  const meals = consumedEntries(entries);
  const samples = today ? sampleDiary(today).filter((sample) => !meals.some((entry) => entry.date === sample.date)) : [];
  const visibleEntries = entries.filter((entry) => entry.date === today && !entry.sample && (entry.mode ?? "meal") === mode);
  const todayMeals = meals.filter((entry) => entry.date === today && !entry.sample);
  function preview(entryId: string, source: MealItem) {
    setSaved(recordSwapPreview(window.localStorage, entryId, source, bangkokDate()));
  }

  function save(draft: MealDraft) {
    setSaved(confirmDraft(window.localStorage, draft));
    setReview(undefined);
  }
  return <main>
    <BrandHeader />
    <ScoreHome entries={[...samples, ...meals]} today={today} />
    <div className="mode-switch" role="group" aria-label={labels.diaryTitle}>
      {(["meal", "grocery"] as const).map((value) => <button key={value} aria-pressed={mode === value}
        onClick={() => setMode(value)}>{value === "meal" ? labels.meals : labels.groceries}</button>)}
    </div>
    <DiaryChat mode={mode} confirmed={new Map(entries.map((entry) => [entry.id, entry.items]))} today={todaysIntake(entries, today)} onPreview={preview} onReview={setReview} />
    <CatalogueBrowser key={mode} mode={mode} onReview={setReview} />
    <section className="card entries"><h2>{labels.todayEntries}</h2>
      {visibleEntries.length ? <ul>{visibleEntries.toReversed().flatMap((entry) => entry.items.map((item, index) => {
        const food = foodById.get(item.foodId)!;
        return <li key={`${entry.id}-${index}`}><strong>{foodName(food, language)}</strong>
          <small>{item.servings} × {servingLabel(food.serving, labels)}</small></li>;
      }))}</ul> : <p>{labels.confirmedHere}</p>}
      {mode === "meal" && todayMeals.length > 0 && <details className="entry-swaps">
        <summary>{labels.swapIdeas}</summary>
        <SwapCard showHeading={false} items={todayMeals.flatMap((meal) => meal.items)} onPreview={(source) => {
          const meal = todayMeals.find((entry) => entry.items.some((item) => item.foodId === source.foodId && item.servings === source.servings));
          if (meal) preview(meal.id, source);
        }} />
      </details>}
      <LoggingProgress entries={meals} today={today} />
    </section>
    <Link className="card pilot-link" href="/pilot?source=app">{labels.pilotHeading}<span aria-hidden="true">→</span></Link>
    {review && <ReviewDialog key={review.id} review={review} onClose={() => setReview(undefined)} onConfirm={save} />}
  </main>;
}
