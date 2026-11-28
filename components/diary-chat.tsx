"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { createDraftId } from "../lib/draft-id";
import {
  chatReply, replyForTurn, type ChatReply, type DiaryMode, type DraftMatch,
} from "../lib/diary-chat";
import { foodById, foods, mealTotals } from "../lib/catalogue";
import { eligible } from "../lib/swaps";
import { foodName, mealAmounts } from "../lib/i18n";
import type { MealItem } from "../lib/types";
import { score } from "../lib/scoring";
import { useLanguage } from "./language";
import { useProfile } from "../lib/profiles";
import { DictationButton } from "./dictation-button";
import { SwapCard } from "./swap-card";

// Proactive: does any logged item have a healthier swap within the price cap?
function hasSwap(items: MealItem[]) {
  return items.some(({ foodId }) => {
    const original = foodById.get(foodId);
    return original ? foods.some((alternative) => eligible(original, alternative)) : false;
  });
}

export type Review = { id: string; match: DraftMatch; mode: DiaryMode };
type Turn = { id: string; message: string; reply: ChatReply; text?: string; pending?: boolean; ai?: boolean };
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
  const said = turn.text ? <p className="ai-text">{turn.text}</p> : null;
  if (turn.pending && reply.kind === "help") return <p>{labels.thinking}</p>;
  if (reply.kind === "help") return said ?? <p>{mode === "grocery" ? labels.groceryHelp : labels.chatHelp}</p>;
  if (reply.kind === "swaps") {
    const { sourceId } = reply;
    return <>{said}<SwapCard items={reply.items} scope="items" onPreview={sourceId && confirmed.has(sourceId)
      ? (source) => onPreview(sourceId, source) : undefined} /></>;
  }
  if (reply.kind === "score" || reply.kind === "today") {
    const totals = reply.kind === "today" ? reply.totals : mealTotals(reply.items);
    if (!totals) return <>{said}<p>{labels.emptyDiary}</p></>;
    return <>{said}<p>{reply.kind === "today" ? labels.scoreTitle : labels.scoreForItems} · <strong>{score(totals)}/100</strong></p>
      <p>{labels.nutritionEstimates} · {mealAmounts(labels, totals)}</p></>;
  }
  return <>
    {said}
    {reply.items.length > 0 && <ul>{reply.items.map(({ foodId, servings }, i) =>
      <li key={i}>{foodName(foodById.get(foodId)!, language)} × {servings}</li>)}</ul>}
    {reply.unknown.length > 0 && <p>{labels.unmatched.replace("{items}", () => reply.unknown.join(", "))}</p>}
    {reply.items.length > 0 || reply.ambiguous.length > 0 ? <>
      <p>{confirmed.has(turn.id) ? labels.savedEntry : labels.draftReady}</p>
      {!confirmed.has(turn.id) && <button type="button" onClick={() => onReview({ id: turn.id, match: reply, mode })}>
        {labels.reviewEntry} <span aria-hidden="true">→</span>
      </button>}
    </> : <p>{mode === "grocery" ? labels.groceryHelp : labels.chatHelp}</p>}
    {reply.items.length > 0 && !reply.ambiguous.length && hasSwap(reply.items) && <div className="proactive-swap">
      <p className="note"><strong>{labels.proactiveSwap}</strong></p>
      <SwapCard items={reply.items} scope="items" showHeading={false}
        onPreview={confirmed.has(turn.id) ? (source) => onPreview(turn.id, source) : undefined} />
    </div>}
  </>;
}

export function DiaryChat({ mode, today, confirmed, onReview, onPreview }: ChatProps) {
  const { language, labels } = useLanguage();
  const profile = useProfile();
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
    const turn: Turn = { id: createDraftId(), message, reply, pending: true };
    const turnMode = mode;
    setTexts((old) => ({ ...old, [mode]: "" }));
    setThreads((old) => ({ ...old, [mode]: [...old[mode].slice(-11), turn] }));
    const history = turns.slice(-3).flatMap((t) => [
      { role: "user" as const, content: t.message },
      ...(t.text ? [{ role: "assistant" as const, content: t.text }] : []),
    ]);
    const update = (patch: Partial<Turn>) => setThreads((old) => ({
      ...old, [turnMode]: old[turnMode].map((t) => t.id === turn.id ? { ...t, ...patch } : t),
    }));
    // Agentic path (OpenAI tool calling on the server); the local reply above stays if it fails.
    fetch("/api/agent", {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ message, mode, language, history, today, context: context ?? [],
        profile: profile ? { conditions: profile.conditions, ...(profile.dailyBudgetThb ? { dailyBudgetThb: profile.dailyBudgetThb } : {}) } : null }),
    }).then(async (res) => {
      if (!res.ok) return update({ pending: false });
      const data = await res.json() as { text?: string; reply?: ChatReply };
      const agentReply = data.reply && (data.reply.kind !== "draft" || data.reply.items.length || data.reply.unknown.length) ? data.reply : undefined;
      // Safety rule: a clean local draft for a plain (non-question) message always wins, so logging can't be derailed.
      const cleanLocalDraft = reply.kind === "draft" && reply.items.length > 0 && !reply.unknown.length && !reply.ambiguous.length
        && !/[?？]|ไหม|อย่างไร/u.test(message);
      if (cleanLocalDraft) {
        // Keep the exact local draft; show the agent's words only if its draft matches what was typed.
        const key = (items: MealItem[]) => items.map((i) => `${i.foodId}:${i.servings}`).sort().join(",");
        const same = (data.reply?.kind === "draft" || data.reply?.kind === "swaps") && key(data.reply.items) === key(reply.items);
        return update({ pending: false, ...(same && data.text ? { ai: true, text: data.text } : {}) });
      }
      if (agentReply?.kind === "swaps" || agentReply?.kind === "score") {
        update({ pending: false, ai: true, text: data.text, reply: { ...agentReply, ...(sourceId && mode === "meal" ? { sourceId } : {}) } });
      } else {
        update({ pending: false, ai: Boolean(data.text || agentReply), text: data.text, ...(agentReply ? { reply: agentReply } : {}) });
      }
    }).catch(() => update({ pending: false }));
  }

  return <section className="card chat" aria-labelledby="chat-title">
    <div className="chat-head"><span className="chat-mark" aria-hidden="true">ก</span><h2 id="chat-title">{labels.chatTitle}</h2></div>
    <div className="thread" role="log" aria-label={labels.chatTitle} tabIndex={0} ref={threadRef}>
      {!turns.length && <article className="turn"><small>KinDee</small><div className="bubble">
        {mode === "meal" ? labels.mealWelcome : labels.groceryWelcome}
      </div></article>}
      {turns.map((turn) => <Fragment key={turn.id}>
        <article className="turn user-turn"><small>{labels.you}</small><div className="bubble">{turn.message}</div></article>
        <article className="turn"><small>KinDee{turn.ai && <span className="ai-tag">{labels.aiAgent}</span>}</small><div className="bubble">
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
