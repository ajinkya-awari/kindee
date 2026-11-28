# KinDee Design Summary

From the team's two design PDFs, now in this folder (see [README.md](README.md) for images and colour tokens):
- `pitch-deck-and-app-mockups.pdf` — 6-slide pitch with 4 phone mockups (images: `pitch-deck-images/`)
- `product-and-visual-implementation-brief.pdf` — 30 pages (pages 1–13 as images: `brief-images/`): 13-page product/visual brief + the original 17-page spec as appendix

---

## Product in one line

**"Swap, don't switch."** A bilingual (Thai + English) AI food assistant: log meals, understand sodium and sugar,
and get a familiar Thai alternative without unnecessary extra cost. Track: **Molecule** (food, nutrition and lifestyle).

## Visual style (from the deck)

| Element | Design |
|---|---|
| Dark surfaces | Deep green-black (title, solution, impact slides; dark text) |
| Light surfaces | Warm cream background with beige cards |
| Accent | Burnt orange / terracotta (headline word "Better", buttons, big numbers) |
| Positive | Soft green chips ("Swap idea", "+4 to your score", "▲ 6 vs yesterday") |
| Type | Bold geometric display headings + clean sans body; very large numbers for scores |
| Shapes | Rounded cards and pill buttons; phone frames with thick dark outline |
| Tone | Calm, warm, food-first; no medical look |

When building, put these in CSS variables (`--ink`, `--cream`, `--card`, `--accent`, `--good`) so every screen matches the deck.

## The four screens (deck p. 5 — "Talk, type, tap or scan")

| Screen | Content |
|---|---|
| **Home score** | "Today 72/100", "▲ 6 vs yesterday", Last week 66, Last month 61, **Add a meal** button |
| **Swap card** | "Lunch · ฿60 — Pad kra pao" → Swap idea "Less sauce, extra veg" → "฿63 · +5%" → "+4 to your score" → **Swap it** |
| **Ask the agent** | Chat: "Kra pao and Thai milk tea" → "Logged. Try 50% sweet for the tea?" → Yes; input "Say or type… Mic · Scan" |
| **Add manually** | Breakfast / Lunch chips, Dish, Price, **Scan barcode**, **Add meal** |

All mockups are marked "illustrative, sample data".

## Architecture (brief pp. 2, 5–6)

**AI handles language; deterministic code handles numbers and constraints.**
Log (search or free text) → Confirm (food IDs + servings) → Calculate (database nutrition + daily score) →
Analyze (biggest sodium/sugar contributors) → Recommend (filter swaps, explain).

Reliability rules before logging:
| Case | Behaviour |
|---|---|
| Missing quantity | Assume 1 serving; disclose and allow editing |
| Unsupported dish | Localized warning + searchable supported list; **never invent** |
| Ambiguous name | Show matches, ask the user to pick |
| Multiple dishes | Extract each, confirm together |
| Known aliases | Resolve to the same food ID |
| Invalid quantity | Reject zero, negative, nonsense |
| Partial recognition | Keep supported items, flag excluded ones |

## Data (brief pp. 3–4)

Nine fields, all per one standard serving: `food_id`, `thai_food_name`, `romanized_aliases`, `food_category`,
`standard_serving_size`, `estimated_price_thb`, `sodium_mg_per_serving`, `sugar_g_per_serving`, `calories_kcal_per_serving`.
MVP catalogue: **25–30 foods**, including lower-sodium/lower-sugar alternatives. Values are illustrative estimates.

## Score (brief pp. 8–9)

- **Daily Sodium & Sugar Score** = (sodium points + sugar points) × 5.
- Sodium: 10 points at ≤ 2,000 mg, minus 1 per started 200 mg above. Sugar: 10 points at ≤ 24 g (experimental proxy), minus 1 per started 2.4 g above. Floor at 0.
- Calories shown, not scored. Worked example: 2,600 mg + 36 g → (7 + 5) × 5 = **60/100**.
- Incomplete days are provisional; "100 does not mean a perfectly healthy diet".

## Swaps (brief pp. 10–11)

Identify biggest contributor → retrieve alternatives → filter (must reduce nutrient; price cap) → simulate new score → explain.
Never change the meal automatically; if no valid alternative, say so.
Example: Thai tea 30 g sugar ฿40 → less-sweet Thai tea 12 g sugar ฿40 = 18 g less, 60% reduction, same price.

## MVP scope (brief p. 12)

**Essential:** curated database · Thai/English UI and both logging methods · editable confirmation · meal and daily totals · provisional score · budget-filtered swaps with score simulation · grounded bilingual explanations.
**Later:** photos, fuzzy/mixed-language matching, **voice**, weekly trends, personal thresholds, preference learning, restaurant data.
Single agent — no multi-agent architecture.

## Pitch story (deck)

1. **Problem:** Thai adults eat ~3,636 mg sodium/day (WHO: under 2,000); 69% add fish/soy sauce; low-sodium condiments cost 2–3×; 63.76% say high prices make healthy eating harder.
2. **What's been tried:** Healthier Choice logo, "Normal sweetness = 50%" campaign, Mahidol INMU iFood, FoodChoice barcode scanner, SAANSOOK. **Gap:** they log what you ate; few estimate sodium; none suggest a cheaper Thai swap.
3. **Solution:** track and gamify (score like a step counter) + swap, don't switch; rooted in Thai food; price aware.
4. **Impact:** urban working-age Thais who eat out; scale via INMU, ThaiHealth, delivery apps, workplace canteens; next: real data and prices, user testing. Wellness only — no diagnosis or treatment.

---

## ⚠️ Mismatches to settle before building

| Topic | Deck | Brief | Repo README / AGENTS.md | Python engine | Decide |
|---|---|---|---|---|---|
| **Price cap** | 5% | "5% or 10% — open" | **10%** ("latest cap") | not covered | Pick one; update deck or code |
| **Score method** | 72/100 example | Sodium & Sugar, 24 g | Sodium & Sugar, 24 g | **7 nutrients, 65 g sugar** | Brief + README agree → engine is the odd one out |
| **Catalogue size** | "curated food set" | 25–30 foods | 12–16 reviewed items | — | `foods.csv` has 126 + `products.csv` 160 — pick a 25–30 subset for the demo |
| **Swap example** | "Less sauce, extra veg" ฿63 (+5%) | Less-sweet Thai tea, same ฿40 | Less-sweet Thai tea ฿40 | half-sweet tea | Use one example in both demo and deck |
| **Stats** | 3,636 mg; 69% add sauce | — | — | — | Research pack says 88.2% / 89.1% — use the deck's sourced numbers consistently |
| **Input modes** | Talk, type, tap or **scan** | Voice and photos "later" | Barcode/voice after core | — | Demo type + tap; show mic/scan as "next" |
| **Placeholders** | "[Team name]", "[Contact]" on slides 1 and 6 | — | — | — | Fill in before submission |
