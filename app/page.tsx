"use client";

import { Activity, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useLanguage } from "../components/language";
import { MealEntry } from "../components/meal-entry";
import type { Review } from "../components/diary-chat";
import { FoodDiary } from "../components/food-diary";
import { Elephant } from "../components/dashboard-art";
import { DashboardHeader, classicGarden, readDashboardView, storedAppearance, subscribeDashboard, type AppearanceChoice } from "../components/dashboard-header";
import { HealthCalendar } from "../components/health-calendar";
import { LoggingProgress, ScoreCard, NutritionFocus, ScoreHistory, ConfirmedMeals } from "../components/score-home";
import { HydrationCard, GardenCards, ShareScore } from "../components/pratik-wellness";
import { DemoControls, DemoNotice, useStage } from "../components/demo-stage";
import { stageEntries, type StagePersona } from "../lib/demo-stage";
import { useProfile } from "../lib/profiles";
import { sampleDiary } from "../data/sample-diary";
import { todaysIntake } from "../lib/diary-chat";
import { score } from "../lib/scoring";
import { bangkokDate, confirmDraft, consumedEntries, readDiary, recordSwapPreview, removeEntryItem } from "../lib/diary";
import { ConditionScore } from "../components/condition-score";
import { subscribeBangkokDay } from "../lib/dashboard-date";
import { recordGardenAction } from "../lib/pratik-wellness";
import type { DiaryEntry, MealDraft, MealItem } from "../lib/types";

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
  const stage = useStage();
  if (stage.key === "error" || stage.key === "loading") return <DemoNotice failed={stage.key === "error"} />;
  return <Dashboard key={stage.key} persona={stage.persona} />;
}

function Dashboard({ persona }: { persona: StagePersona | null }) {
  const { labels, language } = useLanguage();
  const profile = useProfile();
  const previousHomeScoreRef = useRef<number | null>(null);
  const [saved, setSaved] = useState<DiaryEntry[]>();
  const [review, setReview] = useState<Review>();
  const [appearanceChoice, setAppearance] = useState<AppearanceChoice>();
  const [selectedDate, setSelectedDate] = useState("");
  const [reviewedDay, setReviewedDay] = useState("");
  const today = useSyncExternalStore(subscribeBangkokDay, bangkokDate, () => "");
  const view = useSyncExternalStore(subscribeDashboard, readDashboardView, () => "home" as const);
  const appearance = appearanceChoice ?? (today ? storedAppearance() : classicGarden);
  const entries = stageEntries(saved ?? (today ? browserDiary() : []), persona);
  const intake = todaysIntake(entries, today);
  const selected = selectedDate || today;
  const selectedLabel = selected ? new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", {
    dateStyle: "full", timeZone: "UTC",
  }).format(new Date(selected + "T00:00:00Z")) : "";

  const dayItems = (day: string) => consumedEntries(entries).filter((entry) => entry.date === day && !entry.sample).flatMap((entry) => entry.items);

  function preview(entryId: string, source: MealItem) {
    const day = bangkokDate();
    const updated = recordSwapPreview(window.localStorage, entryId, source, day);
    setSaved(updated);
    if (stageEntries(updated, persona).some((entry) => entry.id === entryId && entry.date === day && !entry.sample && entry.mode !== "grocery"
      && entry.items.some((item) => item.foodId === source.foodId && item.servings === source.servings))) {
      recordGardenAction(day, "swap");
    }
  }

  function reviewNutrition() {
    if (today && intake) {
      recordGardenAction(today, "nutrition");
      setReviewedDay(today);
    }
  }

  function save(draft: MealDraft) {
    setSaved(confirmDraft(window.localStorage, draft));
    setReview(undefined);
  }

  return <main className="dashboard" data-theme={appearance.theme} data-mode={appearance.mode}>
    <DashboardHeader identity={persona === "diabetes" ? labels.demoIdentity : profile && !profile.demo ? profile.name : profile?.demo === "new" || persona === "new" ? labels.profileNew : undefined} view={view} appearance={appearance} onChange={setAppearance} />
    {view === "home" && <>
      <section className="welcome-banner">
        <div><h1>{labels.welcome}</h1><p>{labels.guide}</p></div><Elephant />
        <div className="welcome-actions"><a className="log-meal" href="#food">{labels.logMeal}</a>
          {today && <ShareScore day={today} score={intake ? score(intake) : null} />}
        </div>
      </section>
      <div className="home-summary">
        <ScoreCard entries={entries} day={today} title={labels.today} home previousHomeScoreRef={previousHomeScoreRef} />
        {profile && profile.conditions.length > 0 && <ConditionScore items={dayItems(today)} conditions={profile.conditions} age={profile.age} />}
        <ScoreHistory entries={[...(today && !persona ? sampleDiary(today) : []), ...entries]} day={today} />
        {today && <HydrationCard day={today} live />}
      </div>
      <div className="dashboard-columns">
        <div><NutritionFocus entries={entries} day={today} onReview={reviewNutrition} />
          <ConfirmedMeals entries={entries} day={today} />
        </div>
        <div>
          {today && <GardenCards compact entries={entries} day={today} reviewedToday={reviewedDay === today} />}
          <section className="card"><h2>{labels.rewards}</h2><LoggingProgress entries={entries} today={today} />
            <a className="text-link" href="#rewards">{labels.garden} →</a></section>
        </div>
      </div>
    </>}
    <Activity mode={view === "food" ? "visible" : "hidden"}>
      <FoodDiary entries={entries} today={today} onPreview={preview} onReview={setReview}
        onRemove={(id, index) => setSaved(removeEntryItem(window.localStorage, id, index))}
        maxPriceSatang={profile?.dailyBudgetThb ? profile.dailyBudgetThb * 100 : undefined} />
      {review && <ReviewDialog key={review.id} review={review} onClose={() => setReview(undefined)} onConfirm={save} />}
    </Activity>
    {view === "health" && <div>
      <h1 className="view-title">{labels.health}</h1>
      <HealthCalendar entries={entries} day={today} selected={selected} onSelect={setSelectedDate} />
      <h2 className="day-heading"><time dateTime={selected}>{selectedLabel}</time></h2>
      <div className="dashboard-columns"><div><ScoreCard entries={entries} day={selected} title={selectedLabel} />
        {profile && profile.conditions.length > 0 && <ConditionScore items={dayItems(selected)} conditions={profile.conditions} age={profile.age} />}
        <NutritionFocus key={selected} entries={entries} day={selected} onReview={() => { if (selected === today) reviewNutrition(); }} />
      </div><div><ConfirmedMeals entries={entries} day={selected} />
        {selected && <HydrationCard day={selected} />}
      </div></div>
    </div>}
    {view === "rewards" && <>
      <h1 className="view-title">{labels.rewards}</h1>
      {today && <GardenCards entries={entries} day={today} reviewedToday={reviewedDay === today} />}
      <section className="card"><h2>{labels.diaryTitle}</h2><LoggingProgress entries={entries} today={today} /></section>
    </>}
    <Link className="card pilot-link" href="/pilot?source=app">{labels.pilotHeading}<span aria-hidden="true">→</span></Link>
    <DemoControls />
  </main>;
}
