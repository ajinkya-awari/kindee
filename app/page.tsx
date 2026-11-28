"use client";

import { useState, useSyncExternalStore } from "react";
import { BrandHeader, useLanguage } from "../components/language";
import { MealEntry } from "../components/meal-entry";
import { ScoreHome } from "../components/score-home";
import { SwapCard } from "../components/swap-card";
import { sampleDiary } from "../data/sample-diary";
import { bangkokDate, confirmDraft, readDiary } from "../lib/diary";
import type { DiaryEntry } from "../lib/types";

const screens = ["home", "addMeal", "swaps", "ask"] as const;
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

export default function Home() {
  const { labels } = useLanguage();
  const [screen, setScreen] = useState<(typeof screens)[number]>("home");
  const [saved, setSaved] = useState<DiaryEntry[]>();
  const client = useSyncExternalStore(subscribe, getClient, getServer);
  const today = client ? bangkokDate() : "";
  const entries = saved ?? (client ? browserDiary() : []);
  const samples = today ? sampleDiary(today).filter((sample) =>
    !entries.some((entry) => entry.date === sample.date)) : [];
  const history = [...samples, ...entries];
  const todayItems = entries.filter((entry) => entry.date === today).flatMap((entry) => entry.items);

  return <main>
    <BrandHeader />
    <nav aria-label={labels.screens}>
      {screens.map((name) => <button key={name} aria-current={screen === name ? "page" : undefined}
        onClick={() => setScreen(name)}>{labels[name]}</button>)}
    </nav>
    {screen === "home" && <ScoreHome entries={history} today={today} onAdd={() => setScreen("addMeal")} />}
    {(screen === "addMeal" || screen === "ask") && <MealEntry key={screen} ask={screen === "ask"} onConfirm={(draft) => {
      setSaved(confirmDraft(window.localStorage, draft));
      setScreen("home");
    }} />}
    {screen === "swaps" && <SwapCard items={todayItems} />}
  </main>;
}
