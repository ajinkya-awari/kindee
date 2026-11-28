"use client";

import { useState, useSyncExternalStore } from "react";
import { MealEntry } from "../components/meal-entry";
import { ScoreHome } from "../components/score-home";
import { SwapCard } from "../components/swap-card";
import { sampleDiary } from "../data/sample-diary";
import { bangkokDate, confirmDraft, readDiary } from "../lib/diary";
import type { DiaryEntry } from "../lib/types";

const screens = ["Home", "Add meal", "Swaps", "Ask"] as const;
const subscribe = () => () => {};
const getClient = () => true;
const getServer = () => false;

export default function Home() {
  const [screen, setScreen] = useState<(typeof screens)[number]>("Home");
  const [saved, setSaved] = useState<DiaryEntry[]>();
  const client = useSyncExternalStore(subscribe, getClient, getServer);
  const today = client ? bangkokDate() : "";
  const entries = saved ?? (client ? readDiary(window.localStorage) : []);
  const samples = today ? sampleDiary(today).filter((sample) =>
    !entries.some((entry) => entry.date === sample.date)) : [];
  const history = [...samples, ...entries];
  const todayItems = entries.filter((entry) => entry.date === today).flatMap((entry) => entry.items);

  return <main>
    <header className="brand"><h1>KinDee</h1><p>กินดี · Eat Thai, eat better</p></header>
    <nav aria-label="KinDee screens">
      {screens.map((name) => <button key={name} aria-current={screen === name ? "page" : undefined}
        onClick={() => setScreen(name)}>{name}</button>)}
    </nav>
    {screen === "Home" && <ScoreHome entries={history} today={today} onAdd={() => setScreen("Add meal")} />}
    {(screen === "Add meal" || screen === "Ask") && <MealEntry key={screen} ask={screen === "Ask"} onConfirm={(draft) => {
      setSaved(confirmDraft(window.localStorage, draft));
      setScreen("Home");
    }} />}
    {screen === "Swaps" && <SwapCard items={todayItems} />}
  </main>;
}
