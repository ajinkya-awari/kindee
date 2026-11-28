"use client";

import type { Food } from "../lib/types";
import { useLanguage } from "./language";

// Sankalpa's MSG notice: informational only, never changes the score.
export function MsgBadge({ food }: { food?: Food }) {
  const { labels } = useLanguage();
  if (!food?.msg) return null;
  return <span className="msg-badge">{labels.msgListed}</span>;
}
