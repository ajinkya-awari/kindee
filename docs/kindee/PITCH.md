# KinDee Pitch Pack

For Role D and whoever presents. Everything here matches the **live app** (https://kindee-gamma.vercel.app) as of 28 Nov, 13:10.
Re-check the numbers marked ⟳ right before pitching.

---

## 1. Fix these in the deck before 15:30

| Slide | Deck says now | Change to | Why |
|---|---|---|---|
| 1 & 6 | "[Team name]", "[Contact]" | Real team name + one contact | Placeholders look unfinished |
| 4 "Price aware" | "no more than **5%** above your meal" | "no more than **10%** above" | The app (and AGENTS.md) use **10%**. Or change `PRICE_CAP_PERCENT` to 5 — but then the ฿63 kra pao swap (+5%) is the edge case. Pick one; deck and app must match |
| 5 App preview | Home "72/100", swap "+4 to your score" | Use real screenshots of the live app (Home, Swaps showing 2 swaps, Ask with Thai) | Judges will try the app; mockup numbers that differ invite "is this real?" |
| 4 | "Talk, type, tap or **scan**" | "Type in Thai or English, or tap" + "Voice and scan: next" | Voice and barcode aren't built; don't promise them as live |
| New | — | **"Works in any AI agent"** slide (see §4) | MCP is live; strong for the Codex-ambassador judge |
| New / 3 | — | **Evidence** slide (see §5) | Answers "can I actually order this?" |
| 6 | — | "⟳ N people joined the pilot today" | Real demand signal |

---

## 2. The 3-minute script (timed to the real app)

**0:00–0:20 — Promise (no "thank you", no jokes)**
> "Thai adults eat about 3,600 mg of sodium a day — almost double WHO's limit. In the next three minutes you'll see a Thai office worker cut her drink's sugar by more than half — at the same price — in under ten seconds."

**0:20–0:40 — Problem (one person, one moment)**
> "Meet Nok. Bangkok office worker, buying lunch near work. She loves pad kra pao and Thai tea. Existing apps log what she ate. None tell her what to order instead, in Thai, at a price she'll pay."

**0:40–1:45 — Live demo (phone or laptop at 375 px)**
1. **Ask** tab → type **`ขอชาไทยหวานน้อยหนึ่งแก้ว`** → shows *Less-sweet Thai tea ×1*. "She orders the way she talks — in Thai."
2. **Add meal** → `pad kra pao and thai tea` → **Review** → **Confirm** → Home shows **75/100** (1,180 mg sodium, 35 g sugar).
3. **Swaps** → two ideas: **Less-sweet Thai tea, ฿40, +0%, +25 points** and less-sauce kra pao (฿63, +5%). Tap **Swap it** on the tea → **100/100**, **18 g less sugar**, "your diary still shows what you logged."
4. One line: "Prices and nutrition are labelled estimates — and the same-price pattern is real: Karun Thai Tea charges ฿110 for 16 oz whether it's 100% or 40% sweet."

**1:45–2:20 — How it works + Codex**
> "AI reads the language; deterministic code does every number — score, price cap, swaps. That's why it never invents a dish. Codex built it test-first: every rule has a failing test first, logged in PROMPTS.md. And KinDee isn't locked to our app — it's an MCP server, so Codex, ChatGPT or Claude can call it." *(optional 15-s clip: Codex calling `suggest_swaps`)*

**2:20–3:00 — Impact + close**
> "Thailand already made 'normal sweetness' mean 50% — over 30,000 branches joined. KinDee puts that choice, with the price, in Nok's hand at the moment she orders. Next: real vendor prices with one office canteen, then delivery apps. ⟳ N people joined our pilot today."
> **Final slide = contributions** (what we built · evidence · what's next), not "Thank you / Questions?".

---

## 3. Likely judge questions — rehearsed answers

| Question (who's likely to ask) | Answer (≤ 20 s) |
|---|---|
| "Can I actually order this swap?" (Ukrit) | "Yes for drinks: Karun Thai Tea, ฿110 at 100% or 40% sweet, same size — dated price listing in our EVIDENCE.md. Food swaps like less-sauce are modelled; verifying one vendor is our first pilot step." |
| "Who's your first customer, what does the pilot measure?" (Ukrit) | "Office workers via one workplace canteen. We measure: time to log, swaps chosen per week, and whether the quoted price was available. ⟳ N signed up today." |
| "Type an unscripted Thai order." (Piyalitt) | Let them. Polite forms, Thai numbers and units work; unknown dishes are listed as unmatched — never invented. |
| "What did Codex actually do vs you?" (Piyalitt) | "Codex wrote the scaffold, prototype, Thai parser fix, MCP server and pilot sign-up — each test-first; we reviewed every PR and logged prompts + results in PROMPTS.md." |
| "Why does the kra pao swap say +0?" | "Her day is already under the 2,000 mg sodium reference, so the score doesn't change — but it still cuts 450 mg. The score is honest, not inflated." |
| "Is this medical advice?" | "No — wellness guidance only, estimates labelled, no diagnosis or treatment, no health conditions collected." |
| "Where's the data from? Accuracy?" | "Our team's 286-item Thai catalogue (estimates), the Thai FDA reference values, and public sources in EVIDENCE.md. Verified label/vendor data is the next step." |
| "Privacy?" | "The diary stays in the user's browser. The pilot form stores only consenting contacts, never shown publicly; IPs only as a short-lived hash." |
| "Does it travel beyond Thailand?" (SEA Bridge brief) | "The engine is cuisine-agnostic — any catalogue with servings and prices. Thailand is the first format." |

---

## 4. New slide: "Works in any AI agent"

- Title: **KinDee works inside the AI you already use**
- Body: `codex mcp add kindee --url https://kindee-gamma.vercel.app/api/mcp`
- Four tools: read a meal (Thai/English) · score it · suggest swaps within the price cap · search foods
- Line: "No lock-in — the swap logic is a shared, testable service."

## 5. New slide: "The swap is real"

- **Karun Thai Tea frappé 16 oz: ฿110 at 100% sweet = ฿110 at 40% sweet** (price listing dated 7 Sep 2026)
- Estimated ≈ 24 g less sugar for the same price (Thai PBS: regular drinks ≈ 40–75 g)
- "หวานปกติ = หวาน 50%" since 11 Feb 2026 — 11 companies, 30,000+ branches (Dept. of Health, May 2026)
- Sources: `docs/kindee/EVIDENCE.md`

---

## 6. Numbers that must match everywhere (⟳ check before pitching)

| Fact | Value | Source |
|---|---|---|
| Price cap | **10%** | `lib/swaps.ts` `PRICE_CAP_PERCENT` |
| Demo meal score | kra pao + Thai tea = **75/100** | live app |
| Tea swap | ฿40, +0%, −18 g sugar, **100/100** | live app |
| Kra pao swap | ฿63, +5%, −450 mg sodium, +0 | live app |
| Catalogue | 27 foods in app (from 286 in team CSVs) ⟳ more swap families coming (T2) | `data/foods.json` |
| Pilot sign-ups | ⟳ `curl https://kindee-gamma.vercel.app/api/pilot` | live |
| Sodium stat | 3,636 mg/day (WHO < 2,000) | deck slide 2 sources |

## 7. Demo safety

- Open the live app in a **fresh incognito tab** (empty diary) — or know that a previous test meal will be there.
- Backup: screen recording (Cmd+Shift+5) of the exact demo path above.
- Don't submit test sign-ups on production — they count toward the real number.
