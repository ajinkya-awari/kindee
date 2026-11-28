# KinDee — Eat Thai, Eat Better (กินดี)

**Swap, don't switch.** KinDee lets a Thai office worker log lunch in Thai or English, see a daily Sodium & Sugar Score, and get a familiar Thai swap that costs **no more than 10% extra** — with the score change shown before she decides.

**Brief:** a gamified, agentic nutrition app for Thai people — log meals, get nutrition scores, get healthier swaps. KinDee's score works like a step counter for food (today vs yesterday, week, month); the agent reads Thai/English meals and is callable from any AI assistant via MCP.

TSIN × OpenAI Codex Hackathon, London · 28 Nov 2026 · Health & Wellness track (Molecule: food, nutrition and lifestyle).

**Live app:** https://kindee-gamma.vercel.app · **Join the pilot:** https://kindee-gamma.vercel.app/pilot · **MCP:** `https://kindee-gamma.vercel.app/api/mcp`

> Wellness guidance only — no diagnosis or treatment. Nutrition values and prices are labelled estimates unless a source says otherwise.

---

## Try it in 60 seconds

1. Open the live app on a phone (or a narrow window) in a private tab.
2. **Ask** → type `ขอชาไทยหวานน้อยหนึ่งแก้ว` ("one less-sweet Thai tea, please") → it finds *Less-sweet Thai tea ×1*.
3. **Add meal** → `pad kra pao and thai tea` → **Review** → **Confirm** → Home shows **75/100**.
4. **Swaps** → *Less-sweet Thai tea, ฿40, +0%* → **Swap it** → projected **100/100**, 18 g less sugar. Your logged meal is not changed.

## What it does

| Feature | Details |
|---|---|
| Thai + English logging | Free text (polite forms, Thai number words, units like แก้ว/จาน) or pick from the list; editable draft; unknown dishes are listed, never invented |
| Daily Sodium & Sugar Score | (sodium points + sugar points) × 5; 2,000 mg and 24 g references; minus 1 point per started 200 mg / 2.4 g above; today vs yesterday, last week, last month |
| Price-checked swaps | Same food family, equal servings, must cut sodium or sugar without raising the other, ≤ 10% price increase (integer satang check), ranked by score gain per baht; top 2 shown; preview only |
| Diary | Stays in the user's browser (local storage), Asia/Bangkok dates, no duplicate saves |
| Works in any AI agent | Read-only MCP server with `interpret_meal`, `score_meal`, `suggest_swaps`, `list_foods` |
| Pilot sign-up | Consent-based; only a public **count** is exposed |

### Use KinDee from any agent

```bash
codex mcp add kindee --url https://kindee-gamma.vercel.app/api/mcp
```
Then ask: *"I had pad kra pao and Thai tea for lunch. Use KinDee to score it and suggest a swap within 10% extra cost."*

## Evidence and data

- **Real same-price swap:** Karun Thai Tea frappé, 16 oz, ฿110 at 100% sweet and ฿110 at 40% sweet (price listing dated 7 Sep 2026). Sugar reduction (≈ 24 g) is an estimate. → [`docs/kindee/EVIDENCE.md`](docs/kindee/EVIDENCE.md)
- **Policy context:** Thailand's Ministry of Public Health made "normal sweetness" mean 50% from 11 Feb 2026; 11 companies / 30,000+ branches had joined by May 2026. → [`EVIDENCE.md`](docs/kindee/EVIDENCE.md)
- **Food catalogue:** 31 items in the app, drawn from the team's 286-item catalogue ([`foods.csv`](foods.csv), [`products.csv`](products.csv)) plus labelled demo variants. Values are **estimates** or **illustrative samples** (each record keeps its `source`). Reference values: [`thai_rdi.csv`](thai_rdi.csv) (Thai FDA).
- **What is still an estimate:** all catalogue nutrition values, the less-sauce kra pao variant, and gram values for sweetness levels.

## How it's built

- **Next.js (App Router) + TypeScript**, deployed on **Vercel**. Mobile-first, design from [`docs/kindee/design/`](docs/kindee/design/).
- **AI handles language; deterministic code handles every number.** Scoring, price cap and swap rules are pure functions in [`lib/`](lib/) shared by the UI, the MCP server and the tests.
- **Storage:** diary in the browser; pilot sign-ups in Upstash Redis (Vercel Marketplace, free tier) — contacts never logged or returned, IPs only as a short-lived salted hash.
- **Security:** input validation (zod) on every API and tool, size limits, rate limiting, `nosniff` + `Referrer-Policy` headers, no secrets in the repo. → [`docs/kindee/06-security-checklist.md`](docs/kindee/06-security-checklist.md)

## How we used Codex

Codex wrote the scaffold, the end-to-end prototype, the Thai order parser fix, the MCP server, the pilot sign-up, the extra swap families, the top-2 swaps view and the security hardening — each **test-first** (failing test → implementation → passing checks). Claude Code acted as integrator: reviewed every pull request, re-ran all checks on a fresh checkout, merged, and verified the live deploy in a browser. The team set priorities and reviewed results.

- Prompt-by-prompt log with real test output and commit links: [`PROMPTS.md`](PROMPTS.md)
- Every change went through a pull request: [merged PRs](https://github.com/ajinkya-awari/kindee/pulls?q=is%3Apr+is%3Amerged)
- A sceptical-judge review written by Codex before building further: [`docs/kindee/JUDGE-REVIEW.md`](docs/kindee/JUDGE-REVIEW.md)

## Run it locally

```bash
git clone https://github.com/ajinkya-awari/kindee.git && cd kindee
npm ci
npm run dev          # http://localhost:3000
npm test             # 62 tests (one needs a local Redis and is skipped otherwise)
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
