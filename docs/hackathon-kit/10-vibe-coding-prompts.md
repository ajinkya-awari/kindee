# 15 Vibe Coding Prompts (KinDee edition)

The "15 Vibe Coding Prompts" page linked in `AI prompt.md` is behind a sign-up form and isn't public anywhere,
so this is **our own set**, written for Codex and the KinDee build. Each prompt names the files, the check,
and what "done" means — that is what makes agent output consistent.

**How to use:** paste into Codex, one task at a time. When a prompt works well, copy it with the result
into `PROMPTS.md` (see file 08) — that is your "Use of Codex" evidence.

---

## Setup (11:00–11:30)

**1. Scaffold**
```
Read README.md and AGENTS.md. Scaffold a Next.js App Router + TypeScript app with npm in this repo.
Add scripts: dev, build, test (vitest), lint. Add a minimal home page that renders "KinDee".
Run build and test, show the output, then summarise the files you created.
```

**2. Catalogue from CSV**
```
Convert foods.csv and products.csv into data/foods.json with these fields:
id, nameTh, nameEn, aliases[], family, serving, sodiumMg, sugarG, kcal (optional), priceSatang, provenance.
Keep missing values as null, never 0. Write a small test that checks TH001 and TH005 load correctly.
```

**3. Shared types first**
```
Create lib/types.ts with FoodItem, DiaryEntry, MealDraft and SwapPreview as described in README.md.
Every other module must import from here. Do not create duplicate types elsewhere.
```

## Core logic, tests first (by lunch)

**4. Score**
```
Write failing tests for lib/scoring.ts using the score rules in README.md (or the method the team chose),
including exact threshold values, missing nutrients and an empty day. Then implement until all tests pass.
Show the test output.
```

**5. Swap engine + 10% cap**
```
Write failing tests for lib/swaps.ts: ฿60 → ฿66.00 qualifies, ฿66.01 does not; unknown price is not
budget-qualified; a different dish family is never a candidate; a swap must cut sodium or sugar without
raising the other. Use integer satang. Implement until tests pass; show output.
```

**6. Diary in browser storage**
```
Implement lib/diary.ts: versioned localStorage, stable entry IDs, Asia/Bangkok dates, and saving the same
entry twice must not create a duplicate. Wrap storage access in try/catch so the app still renders if storage fails.
Add tests for the duplicate-save case and the Bangkok day boundary.
```

## UI (lunch–14:45)

**7. Mobile dashboard**
```
Build the dashboard for a 375 px phone: today's score, the nutrients behind it, yesterday and the 7/30-day
averages, and an empty state. Commit to one visual direction (distinctive Thai-friendly font, one palette in
CSS variables, no purple gradients, no generic card grid). Check it in the browser with Playwright and fix what looks off.
```

**8. One confirmation screen for every input**
```
Build one MealDraft review screen used by typed text, manual search and (later) barcode. Show matches,
portions, ambiguous dishes as a choice, unmatched items with a note that totals exclude them.
Save only on confirm.
```

## AI route (by 14:45)

**9. Meal interpreter**
```
Add app/api/interpret/route.ts: POST {text, lang} → MealDraft using OpenAI structured output.
Keep the key server-side. Limit input to 500 characters, time out after 8 seconds, and validate every
returned food ID against data/foods.json before responding. Add tests with Thai and English examples
and an unknown dish.
```

**10. Offline fallback**
```
If /api/interpret fails or times out, keep the user's text and open manual search with it pre-filled.
Write a test that simulates a timeout and confirms the manual path still saves a meal.
```

## Fixing and checking

**11. Debug properly**
```
This is failing: <paste error>. Find the root cause before changing anything — reproduce it, explain why
it happens, then make the smallest fix and add a test that would have caught it.
```

**12. Review before merge**
```
Review the diff on this branch like a strict senior engineer: bugs, wrong edge cases (prices, dates,
duplicates), anything that breaks the offline path, and AI leftovers (stubs, any-types, silent catches).
List issues with file:line, worst first. Don't fix yet.
```

**13. End-to-end check**
```
Run the app and use Playwright to: load the sample day, type "pad kra pao gai and thai tea", confirm,
check the score updates, open the swap and check the price and projected score. Report each step pass/fail
with a screenshot description.
```

## Ship (15:30–17:10)

**14. Pre-deploy hardening**
```
Prepare for deploy: run the security checklist in docs/hackathon-kit/06-security-checklist.md, remove placeholder
code and narrating comments, replace weak types, make sure build passes on a clean checkout. Show the output.
```

**15. README for judges**
```
Update README.md for judges: one-paragraph pitch, live URL, how to run locally, data sources and licences,
which numbers are illustrative, what was planned before the event, and a "How we used Codex" section that
links to PROMPTS.md. Keep it under one screen of headings.
```
