"use client";

import { useState } from "react";
import { createDraftId } from "../lib/draft-id";
import { findFoods, type DiaryMode } from "../lib/diary-chat";
import { foodName, servingLabel } from "../lib/i18n";
import { useLanguage } from "./language";
import type { Review } from "./diary-chat";
import { MsgBadge } from "./msg-badge";

export function CatalogueBrowser({ mode, onReview }: { mode: DiaryMode; onReview: (review: Review) => void }) {
  const { labels, language } = useLanguage();
  const [query, setQuery] = useState("");
  const matches = findFoods(query, mode).slice(0, query.trim() ? 12 : 3);
  return <details className="card catalogue">
    <summary>{labels.browseCatalogue}</summary>
    <label htmlFor="catalogue-search">{labels.searchCatalogue}</label>
    <input id="catalogue-search" type="search" maxLength={100} value={query} onChange={(event) => setQuery(event.target.value)} />
    <div className="catalogue-list">{matches.map((food) => <button type="button" key={food.id} onClick={() => onReview({
      id: createDraftId(), mode, match: { items: [{ foodId: food.id, servings: 1 }], unknown: [], ambiguous: [] },
    })}>
      <span><strong>{foodName(food, language)}</strong><MsgBadge food={food} /><small>{servingLabel(food.serving, labels)} · {labels.estimatedPrice}</small></span>
      <span className="price">฿{food.priceSatang / 100} ＋</span>
    </button>)}
    {!matches.length && <p>{labels.noMatches}</p>}</div>
  </details>;
}
