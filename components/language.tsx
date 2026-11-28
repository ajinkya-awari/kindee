"use client";

import { type ReactNode, useSyncExternalStore } from "react";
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

export function BrandHeader({ children, identity }: { children?: ReactNode; identity?: string }) {
  const { language, labels } = useLanguage();
  return <header className="brand">
    <div><b className="wordmark" aria-label="KinDee กินดี">Kin<i>Dee</i> <span lang="th">กินดี</span></b>{identity && <small className="demo-identity">{identity}</small>}</div>
    <div className="brand-actions"><button type="button" lang={language === "en" ? "th" : "en"}
      onClick={() => setLanguage(language === "en" ? "th" : "en")}>
      {language === "en" ? labels.thai : labels.english}
    </button>{children}</div>
  </header>;
}
