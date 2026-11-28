"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createDraftId } from "../lib/draft-id";
import {
  chatReply, replyForTurn, type ChatReply, type DiaryMode, type DraftMatch,
} from "../lib/diary-chat";
import { foodById, mealTotals } from "../lib/catalogue";
import { foodName, mealAmounts } from "../lib/i18n";
import type { MealItem } from "../lib/types";
import { score } from "../lib/scoring";
import { useLanguage } from "./language";
import { DictationButton } from "./dictation-button";
import { SwapCard } from "./swap-card";

export type Review = { id: string; match: DraftMatch; mode: DiaryMode };
type Turn = { id: string; message: string; reply: ChatReply };
type ChatProps = {
  mode: DiaryMode;
  today: ReturnType<typeof mealTotals> | null;
  confirmed: ReadonlyMap<string, MealItem[]>;
  onPreview: (entryId: string, source: MealItem) => void;
  onReview: (review: Review) => void;
};

function Answer({ turn, mode, confirmed, onReview, onPreview }: Omit<ChatProps, "today"> & { turn: Turn }) {
  const { language, labels } = useLanguage();
  const reply = replyForTurn(turn.id, turn.reply, confirmed);
  if (reply.kind === "help") return <p>{mode === "grocery" ? labels.groceryHelp : labels.chatHelp}</p>;
  if (reply.kind === "swaps") {
    const { sourceId } = reply;
    return <SwapCard items={reply.items} scope="items" onPreview={sourceId && confirmed.has(sourceId)
      ? (source) => onPreview(sourceId, source) : undefined} />;
  }
  if (reply.kind === "score" || reply.kind === "today") {
    const totals = reply.kind === "today" ? reply.totals : mealTotals(reply.items);
    if (!totals) return <p>{labels.emptyDiary}</p>;
    return <><p>{reply.kind === "today" ? labels.scoreTitle : labels.scoreForItems} · <strong>{score(totals)}/100</strong></p>
      <p>{labels.nutritionEstimates} · {mealAmounts(labels, totals)}</p></>;
  }
  return <>
    {reply.items.length > 0 && <ul>{reply.items.map(({ foodId, servings }, i) =>
      <li key={i}>{foodName(foodById.get(foodId)!, language)} × {servings}</li>)}</ul>}
    {reply.unknown.length > 0 && <p>{labels.unmatched.replace("{items}", () => reply.unknown.join(", "))}</p>}
    {reply.items.length > 0 || reply.ambiguous.length > 0 ? <>
      <p>{confirmed.has(turn.id) ? labels.savedEntry : labels.draftReady}</p>
      {!confirmed.has(turn.id) && <button type="button" onClick={() => onReview({ id: turn.id, match: reply, mode })}>
        {labels.reviewEntry} <span aria-hidden="true">→</span>
      </button>}
    </> : <p>{mode === "grocery" ? labels.groceryHelp : labels.chatHelp}</p>}
  </>;
}

export function DiaryChat({ mode, today, confirmed, onReview, onPreview }: ChatProps) {
  const { language, labels } = useLanguage();
  const [threads, setThreads] = useState<Record<DiaryMode, Turn[]>>({ meal: [], grocery: [] });
  const [texts, setTexts] = useState({ meal: "", grocery: "" });
  const threadRef = useRef<HTMLDivElement>(null);
  const turns = threads[mode];
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [turns]);

  function send() {
    const message = texts[mode].trim();
    if (!message) return;
    const last = turns.at(-1);
    const previous = last && replyForTurn(last.id, last.reply, confirmed);
    const context = previous && "items" in previous ? previous.items : undefined;
    const sourceId = previous?.kind === "draft" ? last?.id : previous && "sourceId" in previous ? previous.sourceId : undefined;
    const reply = chatReply(message, mode, language, today, context, sourceId);
    const turn = { id: createDraftId(), message, reply };
    setTexts((old) => ({ ...old, [mode]: "" }));
    setThreads((old) => ({ ...old, [mode]: [...old[mode].slice(-11), turn] }));
  }

  return <section className="card chat" aria-labelledby="chat-title">
    <div className="chat-head"><span className="chat-mark" aria-hidden="true">ก</span><h2 id="chat-title">{labels.chatTitle}</h2></div>
    <div className="thread" role="log" aria-label={labels.chatTitle} tabIndex={0} ref={threadRef}>
      {!turns.length && <article className="turn"><small>KinDee</small><div className="bubble">
        {mode === "meal" ? labels.mealWelcome : labels.groceryWelcome}
      </div></article>}
      {turns.map((turn) => <Fragment key={turn.id}>
        <article className="turn user-turn"><small>{labels.you}</small><div className="bubble">{turn.message}</div></article>
        <article className="turn"><small>KinDee</small><div className="bubble">
          <Answer turn={turn} mode={mode} confirmed={confirmed} onReview={onReview} onPreview={onPreview} />
        </div></article>
      </Fragment>)}
    </div>
    <div className="chat-foot"><form className="composer" onSubmit={(event) => { event.preventDefault(); send(); }}>
      <textarea rows={1} maxLength={500} aria-label={labels.message} placeholder={labels.message} value={texts[mode]}
        onChange={(event) => setTexts({ ...texts, [mode]: event.target.value })}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            send();
          }
        }} />
      <div className="composer-actions">
        <DictationButton key={mode + language} onText={(transcript) => setTexts((old) => ({
          ...old, [mode]: [old[mode].trimEnd(), transcript].filter(Boolean).join(" ").slice(0, 500),
        }))} />
        <button className="primary send" disabled={!texts[mode].trim()}>{labels.send} <span aria-hidden="true">↑</span></button>
      </div>
    </form></div>
  </section>;
}
