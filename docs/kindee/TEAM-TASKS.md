# Team Task Split

Four roles, four laptops, four Codex accounts. **Everyone runs Codex on their own laptop with their own ChatGPT login.**
Codex usage is per account and is not pooled, so splitting the work spreads the load and nobody's limit stops the team.

Claim a role at 11:00 by writing your GitHub username next to it (edit this file in your first PR).

| Role | Owner | Owns these files (only this role edits them) | Prompts (`10-vibe-coding-prompts.md`) |
|---|---|---|---|
| **A — Lead / integrator** | ______ | `package.json`, `app/layout.tsx`, `lib/types.ts`, `AGENTS.md`, `CLAUDE.md`, `PROMPTS.md`, `README.md`, Vercel | #1, #3, #14, #15 |
| **B — Data + score + AI** | ______ | `data/`, `lib/scoring.ts`, `app/api/interpret/`, `lib/agent.ts` | #2, #4, #9 |
| **C — Swaps + diary** | ______ | `lib/swaps.ts`, `lib/diary.ts`, their tests | #5, #6, #10 |
| **D — UI + pitch** | ______ | `app/page.tsx`, `components/`, `styles/`, deck | #7, #8, #13, then pitch |

**Why split by files:** two people editing the same file is what causes merge conflicts. If you need a change in a file you don't own,
ask its owner, or put it in your PR description for the integrator.

**Need a new npm package?** Ask Role A — only A edits `package.json`.

---

## Everyone: one-time setup (first 10 minutes)

**Fastest:** paste [setup/START-PROMPT.md](setup/START-PROMPT.md) into your own Codex — it installs, plans, builds and uploads your first task.

Or follow **[setup/README.md](setup/README.md)** — it is automated:

```bash
# Windows (PowerShell, inside the kindee folder)
powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1
# Mac (Terminal, inside the kindee folder)
bash docs/kindee/setup/setup-mac.sh
```

Or paste [setup/CODEX-SETUP-PROMPT.md](setup/CODEX-SETUP-PROMPT.md) into your own Codex and let it do the setup.

Start every session with the **"KinDee - codex"** Desktop shortcut (Windows) or `kindee-codex` (Mac).

## Everyone: the loop for every task

```bash
git switch main && git pull --ff-only          # start from the latest main
git switch -c <branch-name-from-your-role>     # one branch per task
codex                                          # paste the prompt for your task
npm test && npm run typecheck                   # must pass before committing
git add <only your files>
git commit -m "Short description of the change"
git push -u origin HEAD
gh pr create --base main --fill                # or use "Compare & pull request" on GitHub
```

Then post the PR link in the team chat. Role A reviews and merges. After a merge, everyone runs `git switch main && git pull --ff-only`.

---

## Role A — Lead / integrator

| When | Task | Branch | Codex prompt |
|---|---|---|---|
| 11:00 | Scaffold Next.js + TypeScript + vitest | `setup/scaffold` | #1 |
| 11:20 | Shared types (`FoodItem`, `DiaryEntry`, `MealDraft`, `SwapPreview`) — **push fast, everyone builds on these** | `setup/types` | #3 |
| 11:30 | Add `PROMPTS.md`, AGENTS.md build section, CLAUDE.md (from `templates/`) | `setup/agent-docs` | — |
| 11:40 | First Vercel deploy | — | — |
| all day | Review and merge PRs; keep `main` runnable | — | — |
| 16:00 | Hardening + security checklist | `ship/hardening` | #14 |
| 16:45 | README for judges | `ship/readme` | #15 |

Vercel project `kindee1/kindee` is connected to this repo and set to **Next.js at the repo root** (it was wrongly set to
Python in `scoring/`; fixed 28 Nov). Every PR gets a preview automatically. Previews need a Vercel team login —
make production public or create a share link before judging.

```bash
# Deploy from the terminal if needed (after scaffold is merged)
npm install -g vercel     # if not installed
vercel login
vercel link               # once, in the repo folder
vercel env add OPENAI_API_KEY    # paste the key when asked (never commit it)
vercel --prod
```

```bash
# Reviewing and merging a teammate's PR
gh pr list
gh pr checkout <number>
npm ci && npm test && npm run typecheck && npm run build
gh pr merge <number> --squash --delete-branch
```

## Role B — Data + score + AI route

| When | Task | Branch | Codex prompt |
|---|---|---|---|
| 11:30 | Pick the 25–30 demo foods from `foods.csv`/`products.csv` (incl. lower-sodium/sugar alternatives) → `data/foods.json` | `data/catalogue` | #2 |
| 12:15 | Port the **Sodium & Sugar score** to `lib/scoring.ts`, tests first (60/100 worked example from the design brief) | `logic/scoring` | #4 |
| 13:30 | `/api/interpret` — Thai/English free text → meal draft, validated against the catalogue | `ai/interpret` | #9 |

```bash
# Put the API key in a local file only (it is gitignored)
echo "OPENAI_API_KEY=sk-..." > .env.local
npm test -- scoring         # run only the scoring tests
```

## Role C — Swaps + diary

| When | Task | Branch | Codex prompt |
|---|---|---|---|
| 11:30 | Swap engine with the agreed price cap (5% or 10%), tests first; rank by score gain per baht | `logic/swaps` | #5 |
| 12:45 | Diary in browser storage (Bangkok dates, no duplicate saves) | `logic/diary` | #6 |
| 14:00 | Offline fallback: API fails → manual entry still works | `logic/offline` | #10 |

```bash
npm test -- swaps           # run only the swap tests
npm test -- diary
```

Until Role B's scoring is merged, write swap tests against the `lib/types.ts` interfaces and a stub score function.

## Role D — UI + pitch

| When | Task | Branch | Codex prompt |
|---|---|---|---|
| 11:30 | Design tokens from the deck (dark green-black, cream, burnt-orange accent, green chips) in CSS variables | `ui/theme` | #7 (style part) |
| 12:00 | Home score screen (today, vs yesterday, last week, last month) | `ui/home` | #7 |
| 13:00 | Add-meal + confirm-draft screen; swap card | `ui/meal-and-swap` | #8 |
| 14:45 | End-to-end browser check | `ui/e2e` | #13 |
| 15:30 | Deck: fill "[Team name]"/"[Contact]", match demo numbers, contributions slide | — | `07-pitch-and-submission.md` |

```bash
npm run dev                 # check every screen at 375 px wide in Chrome DevTools (Cmd+Opt+I → phone icon)
```

Use sample data from `data/` until Roles B and C merge their logic — don't re-implement score or price checks in components.

---

## Everyone: log your best Codex prompt

Each role adds **at least one** entry to `PROMPTS.md` (prompt → what changed → test result → commit link). "Use of Codex" is 20% of the score.

## If your Codex runs out

```bash
git add <your files> && git commit -m "WIP: <task>" && git push -u origin HEAD
```
Post in the team chat: branch link + goal, current state, failing check, next step. A teammate with Codex left continues on that branch:
```bash
git fetch origin && git switch --track origin/<branch>
```
