# Pitch and Submission

## Judging (each 20%, scored 1–10)

| Criterion | What judges want to see | KinDee evidence |
|---|---|---|
| Real-world impact | A real problem, real users | Thai sodium/sugar stats; Nok's lunch; pilot in one office canteen |
| Innovation & creativity | Something fresh | Price-checked, familiar Thai swap (not a generic calorie counter) |
| Use of Codex | Codex did meaningful, verifiable work | `PROMPTS.md`: prompt → change → test result → commit link; `/codex:review` |
| Technical implementation | It works end to end | Live demo, tests for price cap and score, offline fallback |
| Pitch & communication | Clear in 3 minutes | Script below, rehearsed twice |

Eligibility is checked separately (pass/fail). Top 5 teams per track pitch: **3 min + 2 min Q&A**.

## 3-minute pitch (from the README timings)

| Time | Content |
|---|---|
| 0:00–0:25 | **Opening promise + Nok's problem.** "By the end you'll see how Nok halves her sugar without paying more." No jokes, no thank-yous |
| 0:25–1:45 | **Live demo.** Sample day loaded → type pad kra pao + Thai tea → score → less-sweet tea swap at the same ฿40 → projected score |
| 1:45–2:20 | **How it works + Codex.** Model parses language, catalogue supplies nutrition, code decides price and swap. Show one real Codex prompt and the test it passed |
| 2:20–3:00 | **Pilot + close.** One office canteen; measure time to log, swaps chosen, prices found. Final "contributions" slide |

⚠️ Make the demo numbers match the score method you chose (see file 03, decision 1). Say the prices and totals are illustrative.

## Deck outline (6 slides max, big text)

1. Title + one-line promise
2. Problem: Nok's lunch + one striking stat
3. Demo (or screenshot backup)
4. How it works (one diagram) + how Codex built it
5. Impact and pilot plan
6. **Contributions slide** (what we built, what's next, team) — not "Thank you" or "Questions?"

Winston's slide rules: few words, large fonts, no clutter or logos, don't read slides aloud.

## Likely judge questions (rehearse)

- Where does the nutrition data come from, and how accurate is it?
- Why would Nok log every day? What brings her back?
- How do you know the swap price is real?
- What did Codex do versus what you did?
- Is this medical advice? (No — general guidance, estimates labelled.)

## Submission checklist (deadline 17:30, aim for 17:10)

- [ ] Demo commit tagged/agreed; a teammate ran it from a fresh clone
- [ ] Live Vercel URL opens on a phone and a second laptop
- [ ] Backup screen recording (Cmd + Shift + 5), replayed once
- [ ] README: run instructions, data sources + licences, Codex contribution, disclosure of pre-event planning
- [ ] `PROMPTS.md` with at least one real Codex example
- [ ] Deck exported (PDF) and shareable link checked
- [ ] Repo access for judges confirmed (private repo → check organiser instructions)
- [ ] Submission form sent; confirmation saved
