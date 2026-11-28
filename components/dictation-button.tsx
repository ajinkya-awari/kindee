"use client";

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLanguage } from "./language";

type Result = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
type Constructor = new () => Recognition;

function recognitionAPI() {
  const browser = window as Window & { SpeechRecognition?: Constructor; webkitSpeechRecognition?: Constructor };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}

const subscribe = () => () => {};
const serverAPI = () => undefined;

export function DictationButton({ onText }: { onText: (text: string) => void }) {
  const { labels, language } = useLanguage();
  const API = useSyncExternalStore(subscribe, recognitionAPI, serverAPI);
  const active = useRef<Recognition | null>(null);
  const [state, setState] = useState<"idle" | "listening" | "error">("idle");

  // This control is keyed by diary mode and language. Ignore any queued events
  // from the old recognizer, even if the browser dispatches them after abort.
  useLayoutEffect(() => () => {
    const previous = active.current;
    active.current = null;
    previous?.abort();
  }, []);

  if (!API) return null;

  function toggle() {
    try {
      if (active.current) {
        active.current.stop();
        return;
      }
      if (!API) return;
      const session = new API();
      active.current = session;
      session.lang = language === "th" ? "th-TH" : "en-US";
      session.onresult = ({ resultIndex, results }) => {
        if (active.current !== session) return;
        const text = Array.from(results).slice(resultIndex).filter((result) => result.isFinal)
          .map((result) => result[0].transcript.trim()).filter(Boolean).join(" ");
        if (text) onText(text);
      };
      session.onend = () => {
        if (active.current !== session) return;
        active.current = null;
        setState("idle");
      };
      session.onerror = () => {
        if (active.current !== session) return;
        active.current = null;
        setState("error");
      };
      setState("listening");
      session.start();
    } catch {
      active.current = null;
      setState("error");
    }
  }

  return <>
    <button type="button" onClick={toggle} aria-pressed={state === "listening"}>
      {state === "listening" ? labels.stopDictating : labels.dictate}
    </button>
    {state === "error" && <small role="status" className="dictation-error">{labels.dictationError}</small>}
  </>;
}
