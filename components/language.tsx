"use client";

import { Fragment, useSyncExternalStore } from "react";
import { defaultLanguage, dictionary, type Language } from "../lib/i18n";

const storageKey = "kindee.lang";
let temporaryChoice: Language | undefined;

function browserLanguage(): Language {
  if (temporaryChoice) return temporaryChoice;
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === "th" || saved === "en") return saved;
  } catch {
    // Browsers can disable storage. The switch still works for this visit.
  }
  return defaultLanguage(navigator.language);
}

function setLanguage(language: Language) {
  try {
    window.localStorage.setItem(storageKey, language);
    temporaryChoice = undefined;
  } catch {
    temporaryChoice = language;
  }
  window.dispatchEvent(new Event(storageKey));
}

function subscribe(listener: () => void) {
  window.addEventListener(storageKey, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(storageKey, listener);
    window.removeEventListener("storage", listener);
  };
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, browserLanguage, (): Language => "en");
  return { language, labels: dictionary[language] };
}

export function BrandHeader() {
  const { language, labels } = useLanguage();
  return <header className="brand">
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
      <h1>{labels.brand}</h1>
      <div role="group" aria-label={labels.language} style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {(["th", "en"] as const).map((option) =>
          <Fragment key={option}>
            {option === "en" && <span aria-hidden="true">|</span>}
            <button type="button" lang={option} aria-pressed={language === option}
              style={{ minWidth: 44, borderColor: "var(--cream)", background: language === option ? "#E5F0E8" : "transparent",
                color: language === option ? "#1C2A21" : "inherit" }}
              onClick={() => setLanguage(option)}>{option === "th" ? labels.thai : labels.english}</button>
          </Fragment>)}
      </div>
    </div>
    <p>{labels.tagline}</p>
  </header>;
}
