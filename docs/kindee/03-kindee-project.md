# KinDee: Project Summary

## The idea

**KinDee helps people log what they eat and find a familiar Thai food swap that costs at most 10% more.**

- **User:** Nok, a Bangkok office worker buying lunch near work.
- **Flow:** type a meal in Thai or English (`กินผัดกะเพราไก่กับชาไทย`) → editable draft → confirm →
  daily score (vs yesterday, 7-day, 30-day) → one swap suggestion with price and projected score.
- **Track:** Health & Wellness (partners: SeaBridge, BDMS).
- **Planned stack:** Next.js App Router + TypeScript + npm; diary in browser storage; server-side OpenAI route
  for meal parsing; scoring and price checks as pure functions shared by app and tests; manual entry works offline.

## Repos

| Repo | What it holds |
|---|---|
| `ajinkya-awari/kindee` (private) | README plan, AGENTS.md, `foods.csv` (126 dishes), `products.csv` (160 packaged items), `thai_rdi.csv`, Python `scoring/` engine (29 tests pass) |
| `ajinkya-awari/codex-hackathon` (private research pack — ask Ajinkya for access) | Event notes (`ALL_IN_ONE.md`), plan, pitch PDFs, idea shortlist, data research (Thai recipe sodium, USDA, Thai tea) |

**Team (write access):** `ajinkya-awari` (admin), `skarthika567`, `PratikChakrabortyaz`, `sankygit`.

## Decide in the first 30 minutes (also read design/DESIGN-SUMMARY.md → "Mismatches")

| # | Decision | Options | Recommendation |
|---|---|---|---|
| 1 | **Which score?** README says Sodium & Sugar (24 g sugar ref, demo 60 → 95). Python engine scores 7 nutrients (65 g sugar, meal refs scaled by kcal) | A: README score · B: engine score | Pick one, then make the pitch numbers match it |
| 2 | **Python vs TypeScript** | A: Codex ports scoring to `lib/scoring.ts` · B: separate Python API | A — simpler deploy, and a clear Codex task with the existing tests as the spec |
| 3 | **Pre-event work** | FAQ: work must happen during the event; disclose prior ideas | Ask at check-in. Disclose the plan, data and 26 Nov scoring code in the submission, or rebuild scoring with Codex today |
| 4 | **Swap engine** | Not built yet (candidate search, same dish family, 10% cap) | Top priority after manual logging |
| 6 | **Price cap** — deck says 5%, AGENTS.md says 10%, brief says "open" | 5% · 10% | Pick one; make deck, tests and code match (see design/DESIGN-SUMMARY.md) |
| 5 | **Who integrates** | One person merges to `main`, one backup | Agree at 11:00 |

## Data notes

- All 286 catalogue items are marked "Estimate" or "Illustrative sample". Say so in the demo.
- Sodium RDI 2,000 mg (older Thai RDI 2,400 mg). Sugar 65 g (Thai GDA) vs WHO free-sugar guidance under 50 g.
- Extra data ideas: Mahidol Thai FCD (restricted licence), USDA FoodData Central (CC0),
  the Thai recipe sodium workbook (CC BY 4.0), the HF "Traditional Thai Food for LLM" dataset (check licence and sodium).
- Track brief + team notes: see file 11 (Molecule area; "easy to trust"; rank swaps by score-gain per baht).
- Useful stat from the research pack: 88.2% of Thais exceed the WHO sodium limit; 89.1% add fish sauce.

## Housekeeping

- Add to `kindee/.gitignore`: `__pycache__/`, `*.egg-info/`, `.venv/`, `.pytest_cache/`.
- No issues or PRs yet. The README asks everyone to post one improvement as an issue.
- Keep `PROMPTS.md` in the repo from the first hour (see file 08).
