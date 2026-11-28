import { useState } from "react";
import { dateOffset } from "../lib/diary";
import { todaysIntake } from "../lib/diary-chat";
import { score } from "../lib/scoring";
import type { DiaryEntry } from "../lib/types";
import { useLanguage } from "./language";

export function HealthCalendar({ entries, day, selected, onSelect }: {
  entries: DiaryEntry[]; day: string; selected: string; onSelect: (date: string) => void;
}) {
  const { language, labels } = useLanguage();
  const [viewMonth, setViewMonth] = useState("");
  if (!day) return null;
  const month = viewMonth || selected.slice(0, 7);
  const first = month + "-01";
  const firstDate = new Date(first + "T00:00:00Z");
  const offset = (firstDate.getUTCDay() + 6) % 7;
  const year = firstDate.getUTCFullYear();
  const monthNumber = firstDate.getUTCMonth();
  const length = new Date(Date.UTC(year, monthNumber + 1, 0)).getUTCDate();
  const format = (date: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language === "th" ? "th-TH" : "en-GB", { ...options, timeZone: "UTC" }).format(new Date(date + "T00:00:00Z"));
  function changeMonth(direction: number) {
    setViewMonth(new Date(Date.UTC(year, monthNumber + direction, 1)).toISOString().slice(0, 7));
  }
  return <section className="card calendar">
    <h2>{labels.calendar}</h2>
    <div className="month-controls">
      <button aria-label={labels.previousMonth} onClick={() => changeMonth(-1)}>‹</button>
      <strong>{format(first, { month: "long", year: "numeric" })}</strong>
      <button aria-label={labels.nextMonth} onClick={() => changeMonth(1)}>›</button>
      <button onClick={() => { setViewMonth(day.slice(0, 7)); onSelect(day); }}>{labels.today}</button>
    </div>
    <div className="calendar-days">
      {Array.from({ length: 7 }, (_, i) => <small key={i}>{format(dateOffset("2024-01-01", i), { weekday: "short" })}</small>)}
      {Array.from({ length: offset }, (_, i) => <span key={'blank' + i} />)}
      {Array.from({ length }, (_, i) => {
        const date = dateOffset(first, i);
        const totals = todaysIntake(entries, date);
        const points = totals ? score(totals) : null;
        return <button key={date} aria-pressed={date === selected} aria-current={date === day ? "date" : undefined}
          aria-label={format(date, { dateStyle: "full" }) + " · " + (points === null ? labels.noScore : points + "/100")}
          onClick={() => onSelect(date)}>
          {i + 1}<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 54 9 32C-5 17 14 4 26 16l6 6 6-6c12-12 31 1 17 16Z"
            fill={points === null ? "none" : "#dd91a1"} stroke={points === null ? "#a6b1a6" : "#9b4e62"} strokeWidth="3" /></svg>
        </button>;
      })}
    </div>
    <p className="note">{labels.calendarHelp}</p>
  </section>;
}
