# KinDee Hackathon Kit

Team guides for the **Codex Community Hackathon – London** (TSIN × OpenAI), Saturday 28 November 2026,
Skempton 164, Imperial College London.

## Files

| File | What's inside | When to open it |
|---|---|---|
| [03-kindee-project.md](03-kindee-project.md) | The idea, repos, team, data, **5 decisions to make first**, risks | 09:30 team huddle |
| [11-track-brief-and-team-notes.md](11-track-brief-and-team-notes.md) | SEA Bridge Health & Wellness brief, our 27 Nov notes, what they mean for build and pitch | 10:30 + pitch prep |
| [05-project-docs-templates.md](05-project-docs-templates.md) | PRD / TRD / app flow / design / data / build plan, pre-filled for KinDee | 10:30–11:00 |
| [08-claude-md-and-agents-md.md](08-claude-md-and-agents-md.md) | AGENTS.md additions, CLAUDE.md and PROMPTS.md templates | First 30 min of build |
| [10-vibe-coding-prompts.md](10-vibe-coding-prompts.md) | 15 step-by-step Codex prompts for the whole build, in order | All day |
| [04-prompt-pack.md](04-prompt-pack.md) | Tests-first, design, cleanup, judge stress-test and pitch prompts | All day |
| [06-security-checklist.md](06-security-checklist.md) | Pre-deploy security checks for KinDee (incl. OpenAI spend cap) | Before each deploy |
| [07-pitch-and-submission.md](07-pitch-and-submission.md) | Judging rubric, 3-min pitch script, deck outline, judge questions, submission checklist | From 15:30 |
| [templates/](templates/) | `CLAUDE.md`, `.claude/commands/commit-push-pr.md`, `.claude/settings.json` — copy to the repo root if the team agrees | 11:00 |

Missing numbers (01, 02, 09) are personal laptop-setup notes that aren't shared.

## Today at a glance

| Time | What | File |
|---|---|---|
| 09:30 | Check in early (credits: first 100 only). Ask organisers about pre-event code | 03 |
| 10:00–11:00 | Opening, briefings. Settle score method + MVP. Stress-test the idea | 03, 11, 04 §6, 05 |
| 11:00 | Build starts. Scaffold, AGENTS.md, PROMPTS.md, first push | 08, 10 |
| By lunch | Manual logging → score → one swap works end to end | 10 (#1–6) |
| By 14:45 | Thai/English text interpretation, history, price-cap tests | 10 (#7–10) |
| 15:30 | Feature freeze. Pitch workshop. Start deck | 07 |
| ~16:00 | Cleanup prompts, security check, deploy, record backup video | 04 §4, 06, 10 (#14) |
| 17:10 | Freeze demo commit, rehearse twice, **submit** (deadline 17:30) | 07 |

## How we work

- One branch per task → pull request → the integrator merges to `main` (see the main README).
- Log every good Codex prompt with its result in `PROMPTS.md` — "Use of Codex" is 20% of the score.
