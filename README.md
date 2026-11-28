# KinDee — Eat Thai, Eat Better (กินดี)

**Swap, don't switch.** KinDee lets a Thai office worker log lunch in Thai or English, see a daily Sodium & Sugar Score, and get a familiar Thai swap that costs **no more than 10% extra** — with the score change shown before she decides.

**Brief:** a gamified, agentic nutrition app for Thai people — log meals, get nutrition scores, get healthier swaps. KinDee's score works like a step counter for food (today vs yesterday, week, month); a local interpreter matches Thai and English meal descriptions to the catalogue. MCP-compatible assistants can use the same scoring and swap rules.

TSIN × OpenAI Codex Hackathon, London · 28 Nov 2026 · Health & Wellness track (Molecule: food, nutrition and lifestyle).

**Live app:** https://kindee-gamma.vercel.app · **Join the pilot:** https://kindee-gamma.vercel.app/pilot · **MCP:** `https://kindee-gamma.vercel.app/api/mcp`

> Wellness guidance only — no diagnosis or treatment. Nutrition values and prices are labelled estimates unless a source says otherwise.

---

## Try it in 60 seconds

1. Open Home in a fresh private browsing session on your phone. Choose **Log a meal** to open **Food**, then use **Meals**. The header shows **ภาษาไทย** in English and **English** in Thai. Tap it to switch.
2. In **Chat with KinDee**, type `pad kra pao and thai tea` or `ผัดกะเพราไก่กับชาไทย`. Tap **Send** → **Review entry**, check one serving of each, then **Confirm meal**. Open **Home** to see the bouquet and its score of **75/100**. **Nutrition focus** shows an estimated 1,180 mg sodium and 35 g sugar.
3. Return to **Food**. Under **Today’s entries**, open **Swap ideas**. The less-sweet Thai tea costs **฿40 (+0%)** and adds **25 points**. Tap **Swap it** to preview **100/100** and **18 g less sugar**. The diary keeps the original lunch at 75/100 and awards **First swap · Preview opened**.
4. Compare the less-sauce pad kra pao. The card shows **฿63 (+5%)** and **−450 mg sodium**. This lunch already falls below the sodium reference, so that swap keeps the projected score at 75/100.


**Stage demo profiles** (stored only in your browser, labelled "Demo profile"):
- New user, empty diary: https://kindee-gamma.vercel.app/?demo=new
- Mali, healthy user with 30 days of history: https://kindee-gamma.vercel.app/?demo=healthy
Open each in its own browser window (e.g. normal + private) so they don't overwrite each other.

## What it does

| Feature | What you can do |
|---|---|
| Dashboard | Use Home for the daily bouquet and history, Food for logging and swap previews, Health for the calendar and Rewards for your garden. |
| Instagram card | Open **Create share card** on Home. Download a Story or feed PNG. The numeric score and bouquet have separate sharing controls. |
| Water log | Add or undo a glass for today. Open a past date in Health to see its log. Hydration stays on this device. |
| Bilingual diary | Use one language at a time. The first visit follows the browser language, and the header remembers your choice. Both interfaces accept Thai and English food descriptions. |
| Chat and catalogue | Type a meal, ask about its score or swaps, or browse the catalogue. The local interpreter flags unmatched dishes. Review the food and servings before saving. On browsers with Web Speech recognition, tap **Dictate** to put editable text in the composer, then tap **Send**. |
| Daily Sodium & Sugar Score | Home grows one Thai flower for every 20 score points. The score, estimated nutrient totals and history are shown alongside it. Health lets you inspect a date. The provisional score uses 2,000 mg sodium and 24 g sugar as daily references. Sample history is labelled. |
| Proactive swaps | Log a meal or grocery and KinDee immediately suggests the healthier swap, without being asked. Swaps are ranked by score gain per baht, cost at most 10% more, and never add sodium or sugar. Nothing changes until you confirm. |
| Price-checked swaps | Compare up to two swaps at equivalent servings. Each cuts sodium or sugar without raising the other. The price cap is 10% above the logged item. See the projected daily score or the nutrient saving even when the score stays level. |
| Streak and badge | Consecutive Bangkok dates with confirmed meals count toward the streak. Groceries and sample entries are excluded. Opening a swap preview for a confirmed meal earns the First swap badge. It records a preview only. |
| Storage and pilot | Meals and groceries stay in browser storage. A compact **Join the KinDee pilot** link on Home opens the separate consent form at `/pilot`. Only the cumulative sign-up count is public. |
| AI agent in the chat | Ask a question ("I had kra pao and two Thai teas, what should I change?") and an OpenAI tool-calling agent, ported from teammate Sankalpa's prototype, chooses which tools to call: catalogue search, meal draft, swaps within the 10% cap, score and today's totals. Every number comes from the tested code, the API key stays on the server, and a plain "I ate…" message always saves exactly what was typed. Answers are tagged **KinDee AI**. |
| Groceries | Groceries mode uses teammate Kartika's full `products.csv` (160 packaged products with price, sodium, sugar and energy) and accepts English or Thai brand names, e.g. "coke", "lays", "ชาตรามือ". Same-category swaps, e.g. Vitamilk → Vitamilk Less Sugar. |
| MSG notice | Products whose ingredient list includes MSG show "MSG listed / ระบุผงชูรส". Following Sankalpa's rule, it is informational and does not change the score. |
| MCP | Compatible assistants can call the read-only tools `interpret_meal`, `score_meal`, `suggest_swaps` and `list_foods`. |

### Use KinDee from an MCP-compatible agent

```bash
codex mcp add kindee --url https://kindee-gamma.vercel.app/api/mcp
```
Then ask: *"I had pad kra pao and Thai tea for lunch. Use KinDee to score it and suggest a swap within 10% extra cost."*

## Evidence and data

- **Dated price evidence.** A third-party listing dated 7 Sep 2026 priced both 16 oz Karun Thai Tea frappés at ฿110 for 100% and 40% sweetness. The estimated 24 g difference comes from scaling a reference drink. Karun-specific sugar measurements and current branch prices are unverified. → [`docs/kindee/EVIDENCE.md`](docs/kindee/EVIDENCE.md)
- **Policy context:** Thailand’s “normal sweetness = 50%” campaign gives participating vendors a way to offer less-sweet drinks. → [`EVIDENCE.md`](docs/kindee/EVIDENCE.md)
- **Food catalogue:** 31 items in the app, with eligible swaps in five families. The catalogue is drawn from the team's 286-item catalogue ([`foods.csv`](foods.csv), [`products.csv`](products.csv)) plus labelled demo variants. Values are **estimates** or **illustrative samples** (each record keeps its `source`). Reference values: [`thai_rdi.csv`](thai_rdi.csv) (Thai FDA).
- **What is still an estimate:** all catalogue nutrition values, the less-sauce kra pao variant, and gram values for sweetness levels.

## How it's built

- **Next.js (App Router) + TypeScript**, deployed on **Vercel**. Mobile-first, design from [`docs/kindee/design/`](docs/kindee/design/).
- **Local catalogue matching and deterministic calculations.** Scoring, price cap and swap rules are pure functions in [`lib/`](lib/) shared by the UI, the MCP server and the tests.
- **Storage:** diary in the browser; pilot sign-ups in Upstash Redis (Vercel Marketplace, free tier) — contacts never logged or returned, IPs only as a short-lived salted hash.
- **Security:** input validation (zod) on every API and tool, size limits, rate limiting, `nosniff` + `Referrer-Policy` headers, no secrets in the repo. → [`docs/kindee/06-security-checklist.md`](docs/kindee/06-security-checklist.md)

## How we used Codex

Prateek designed the elephant dashboard, Thai nutrition bouquet, water log and share cards. Sankalpa (sankygit) contributed the mobile diary and chat design. Codex ported it to the bilingual Next.js app and implemented the local interpreter, scoring and swaps, MCP tools, pilot form and diary feedback. Claude Code coordinated the early merges. Codex took over integration for the later releases, including the redesign. The team set the scope and supplied the design brief and data. [Prateek’s dashboard source](https://github.com/ajinkya-awari/kindee/commit/6eda7ed66c4002f0f3d259bbec916b058cfc5b84) [Mobile diary port](https://github.com/ajinkya-awari/kindee/pull/24) · [Home refinements](https://github.com/ajinkya-awari/kindee/pull/26)

- Prompt-by-prompt log and verification notes: [`PROMPTS.md`](PROMPTS.md)
- Implementation history: [merged PRs](https://github.com/ajinkya-awari/kindee/pulls?q=is%3Apr+is%3Amerged)
- A sceptical-judge review written by Codex before building further: [`docs/kindee/JUDGE-REVIEW.md`](docs/kindee/JUDGE-REVIEW.md)

## Run it locally

```bash
git clone https://github.com/ajinkya-awari/kindee.git && cd kindee
npm ci
npm run dev          # http://localhost:3000
npm test             # Redis integration test needs a configured local Redis
npm run typecheck && npm run lint && npm run build
```
The pilot form needs `KV_REST_API_URL` and `KV_REST_API_TOKEN` (Upstash Redis via `vercel env pull .env.local`); everything else runs without keys.

## What was prepared before the event (disclosure)

The FAQ asks teams to say if work builds on earlier material. Before the 11:00 build start on 28 Nov:

- **Planning docs** (24 Nov): the original proposal, now at [`docs/kindee/PROPOSAL.md`](docs/kindee/PROPOSAL.md), and the team workflow.
- **Food data** (25 Nov): `foods.csv`, `products.csv`, `thai_rdi.csv`.
- **A Python scoring prototype** (26 Nov) in [`scoring/`](scoring/) — kept for reference; **the app does not use it** (the app's TypeScript score follows the team's design brief).
- **Design** — pitch deck and visual brief in [`docs/kindee/design/`](docs/kindee/design/).

**All application code** (`app/`, `components/`, `lib/`, `tests/`, the MCP server and the pilot sign-up) was written on 28 Nov from 11:00, starting with PR #3.

## Team and docs

Team KinDee — roles and task split in [`docs/kindee/TEAM-TASKS.md`](docs/kindee/TEAM-TASKS.md). Pitch pack: [`docs/kindee/PITCH.md`](docs/kindee/PITCH.md). All team docs: [`docs/kindee/`](docs/kindee/README.md).

## What's next

Real vendor prices with one workplace canteen, verified label data (INMU, ThaiHealth), delivery-app integration, and a short user pilot measuring time to log, swaps chosen per week, and whether the quoted price was available.
