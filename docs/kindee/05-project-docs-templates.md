# Project Docs Templates (pre-filled for KinDee)

Adapted from the "define everything before you code" Google Doc in `AI prompt.md`.
Fill the gaps in 20 minutes at 10:30, save as `docs/` in the repo, then tell Codex:

> Here are my project documents (docs/). Use these as the source of truth for everything you build.

---

## 01 PRD: what and for whom

- **Name / tagline:** KinDee — Eat Thai, Eat Better. *Log lunch, get a healthier Thai swap that costs at most 10% more.*
- **Problem:** Thai office workers eat out daily; common dishes and drinks are high in sodium and sugar; healthier choices feel unfamiliar or expensive.
- **Target user:** Nok, Bangkok office worker, buys lunch near work, checks her phone at the counter.
- **Must have:** Thai/English meal logging with editable draft · daily score with history · one price-checked swap.
- **Nice to have:** barcode entry · voice entry · streaks.
- **Out of scope:** accounts, cross-device sync, LINE bot, medical advice.
- **User stories:**
  - As Nok, I want to type my lunch in Thai so that logging takes under 10 seconds.
  - As Nok, I want to see one swap at the same price so that I can change my order next time.
- **Success metrics (demo):** log 2 dishes in under 15 seconds · swap shown with price and score change · works with no API.

## 02 TRD: technical choices

- **Frontend / backend:** Next.js App Router, TypeScript, Node, npm.
- **Database:** none — versioned browser storage for the diary; catalogue as versioned JSON.
- **Auth:** none.
- **Hosting:** Vercel.
- **Third-party APIs:** OpenAI (meal interpretation, structured output) — server-side only.
- **Environment variables (names only):** `OPENAI_API_KEY`.
- **Constraints:** bounded input size, request timeout, manual fallback offline, integer satang for prices, `Asia/Bangkok` dates.

## 03 App flow

- **Pages:** Dashboard (today's score + history) · Log meal · Review draft · Swap preview.
- **First screen:** Dashboard with sample day.
- **Core journey 1:** type meal → draft with matches and portions → fix ambiguity → confirm → score updates.
- **Core journey 2:** tap a high-sodium/sugar item → see swap, price, nutrient change, projected score.
- **Empty state:** no meals today → "Log your first meal".
- **Error states:** API timeout → keep text, offer manual search · unmatched dish → shown and excluded from totals.

## 04 UI/UX brief

- **Aesthetic:** pick one lane (see prompt pack §2).
- **Colours / font / radius:** decide once, store as CSS variables.
- **Mode:** light first (demo on a projector).
- **Mobile:** phone-first; must work at 375 px wide.
- **Must render Thai text well** (choose a font with Thai glyphs).

## 05 Data shape

- **FoodItem:** `id`, `nameTh`, `nameEn`, `aliases[]`, `family`, `serving`, `sodiumMg`, `sugarG`, `kcal?`, `priceSatang`, `provenance`.
- **DiaryEntry:** `entryId`, `date` (Bangkok), `items[{foodId, servings, paidSatang?, priceSource}]`.
- **SwapPair:** `fromId`, `toId`, `note`.
- **Sensitive fields:** none stored server-side.

## 06 Build plan (matches README checkpoints)

1. **Setup:** scaffold, AGENTS.md, PROMPTS.md, first deploy — first 30 min.
2. **Data:** catalogue JSON from CSVs; types.
3. **Core:** manual logging → score → one swap (tests first) — by lunch.
4. **AI:** `/api/interpret` with structured output + validation — by 14:45.
5. **Polish:** history cards, empty and error states.
6. **Test:** price cap boundaries, offline fallback, phone check.
7. **Deploy:** Vercel, env vars set, second laptop opens it — by 16:20.
- **Done when:** the README "Minimum acceptance checks" all pass.
