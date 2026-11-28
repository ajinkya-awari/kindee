# KinDee

Mobile web app: log Thai/English meals → daily Sodium & Sugar score → one familiar Thai swap that costs at most 10% more.
Hackathon build (28 Nov 2026). **AGENTS.md is the shared source of truth** for Codex and Claude; this file adds Claude-specific notes.

## Commands
- Install `npm ci` · Dev `npm run dev` · Test `npm test` · Types `npx tsc --noEmit` · Build `npm run build`
- Run test + types before every commit and paste the real output.

## Where things live
- `app/page.tsx`, `components/` — dashboard, meal entry, draft review, swap cards
- `app/api/interpret/route.ts`, `lib/agent.ts` — server-side meal interpretation (OpenAI)
- `lib/scoring.ts`, `lib/swaps.ts`, `lib/diary.ts` — pure logic, all tested
- `data/foods.json`, `data/swaps.json` — catalogue (from `foods.csv`, `products.csv`)

## Rules
- Prices are integer satang. Cap check: `candidate * 100 <= original * 110`.
- Dates use `Asia/Bangkok`. Labels: estimates and sample data are always marked.
- The OpenAI key stays in `app/api/*`. Never import it into client code.
- Model output is validated against the catalogue before it is returned.
- Manual entry must keep working when the API fails or Wi-Fi is down.
- Never commit to `main` directly; branch → PR → integrator merges.

## Roles today
- **Codex builds most features** (it is judged — log good prompts in PROMPTS.md).
- Claude: setup, git, deploys, debugging, reviews (`/codex:review`), deck.

## Workflow
1. Plan first (Shift+Tab twice) for anything touching more than one file.
2. Write or update the test before the code for `lib/`.
3. Check UI changes in a browser (Playwright) on a 375 px wide viewport.

## Mistakes to avoid (add a line every time Claude gets something wrong)
- 
