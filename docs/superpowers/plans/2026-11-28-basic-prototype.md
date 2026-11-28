# Basic KinDee Prototype Implementation Plan

> Execute inline after Role A says “go.” Use Superpowers test-driven-development for the logic.

**Goal** — Demonstrate one complete flow from Thai or English input to a confirmed diary entry and a price-checked swap preview.

**Architecture** — The catalogue and TypeScript rules drive all numeric results. A local alias matcher produces editable drafts. The Next.js UI saves confirmed entries to browser storage and simulates swaps separately.

**Stack** — Node 24, Next.js App Router, TypeScript, Vitest, Playwright, Vercel.

## 1. Establish the base · Role A

- [ ] Recheck both PRs with `gh pr checks 3` and `gh pr checks 4`. When both pass, squash-merge #3 then #4 with `gh pr merge <number> --squash --delete-branch`.
- [ ] Run `git switch main && git pull --ff-only && npm ci && git switch -c proto/basic`. Keep the existing untracked generated file out of commits.
- [ ] Define catalogue, draft, diary and swap types in `lib/types.ts`. Use stable food and draft IDs, integer satang, per-serving nutrients and catalogue provenance.

## 2. Build and verify the rules · Roles B and C

- [ ] Write `tests/scoring.test.ts`, `tests/swaps.test.ts`, `tests/diary.test.ts` and `tests/interpret.test.ts` before implementation. Run `npm test -- scoring swaps diary interpret` and capture the missing-implementation failures.
- [ ] Role B creates `data/foods.json` with 25–30 entries based on the two CSVs. Preserve row IDs and estimate provenance. Use TH001 and TH005 for the demo. Use equivalent servings for same-family alternatives and mark any modeled variants separately from source rows. Leave absent source values unknown or choose rows with complete values.
- [ ] Role B implements `lib/scoring.ts`. Test 2,600 mg plus 36 g → 60, exact and just-over reference thresholds, and the floor. Apply 10 points per nutrient, then subtract the ceiling of the excess divided by 200 mg or 2.4 g, respectively. Sum the floored points and multiply by five.
- [ ] Role B implements `lib/interpret.ts`. Check “pad kra pao and thai tea” and “ผัดกะเพราไก่กับชาไทย” for the same pair, test partial matches with an unknown dish, and preserve ambiguous matches for selection. Default to one editable serving. Match against the catalogue only.
- [ ] Role C implements `lib/swaps.ts`. Test ฿60 → ฿66.00 and ฿66.01, nutrient trade-offs, and a cross-family candidate. Require an equivalent serving and a strict improvement in one nutrient with no increase in the other. Compare integer prices by cross-multiplication with `PRICE_CAP_PERCENT = 10`. Rank by projected daily score gain per baht of swap price and use a stable tie-break.
- [ ] Role C implements `lib/diary.ts` and `data/sample-diary.ts`. Confirm the same draft ID twice and assert one saved entry. Test the Bangkok midnight boundary. Use browser localStorage and seed clearly labeled prior-day entries relative to Bangkok today. Run the four test files again and capture passes.

## 3. Connect the four screens · Role D

- [ ] Use `app/page.tsx`, `app/globals.css` and `components/` for Home, Add meal, Swap and Ask.
- [ ] Home shows today, the change from yesterday and averages over logged days in the prior 7 and 30 days. Empty periods show no score. Label sample data and estimated nutrients and prices.
- [ ] Add meal supports manual selection and typed input. Show recognized and unknown dishes, editable positive servings and a confirm action. Ask uses the same alias matcher and forwards its draft to that confirmation. Only confirmation saves.
- [ ] The Swap card shows price, percentage difference and score gain. “Swap it” opens a preview without changing diary contents. Use the design summary palette as CSS variables, support Thai text and check layout at 375 px.

## 4. Verify and publish · Role A

- [ ] Run `npm run build`, `npm test`, `npm run lint` and `npx tsc --noEmit`. Capture actual output and exit statuses.
- [ ] Run the app and open it in Playwright at 375 px. Inspect Home, type the demo meal, confirm both recognized items, open the swap, and verify the diary is unchanged by preview. Also inspect Ask and manual selection. Describe each screen.
- [ ] Review the diff for changes under `scoring/`, credentials, and tracked environment files. Add the prompt, verification and implementation commit to `PROMPTS.md`. Commit, push `proto/basic`, and open one PR into `main` titled “Basic end-to-end prototype (all roles)” with an ownership map. Verify the Vercel preview and report both links.
