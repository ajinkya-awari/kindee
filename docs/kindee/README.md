# KinDee Team Docs

Everything the team needs for the **Codex Community Hackathon – London** (TSIN × OpenAI), Saturday 28 November 2026,
Skempton 164, Imperial College London.

**New here? Paste [setup/START-PROMPT.md](setup/START-PROMPT.md) into your Codex.** Then use [TEAM-TASKS.md](TEAM-TASKS.md) — claim a role, run the setup commands, and work only in your own files.

## Files

| File | What's inside | When | Open it with |
|---|---|---|---|
| [setup/](setup/README.md) | **One-command laptop setup** (Windows + Mac), Codex setup prompt, start shortcuts | Before 11:00 | `bash docs/kindee/setup/setup-mac.sh` · `powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1` |
| [TEAM-TASKS.md](TEAM-TASKS.md) | 4 roles, file ownership, branches, exact commands per role | 11:00 | `open docs/kindee/TEAM-TASKS.md` |
| [design/](design/README.md) | **Mockup images**, design PDFs, page images, colour tokens — attach `design/pitch-deck-images/slide-05.png` to Codex | Before UI work | `codex -i docs/kindee/design/pitch-deck-images/slide-05.png` |
| [event/](event/) | SEA Bridge track brief slides + our 27 Nov meeting notes | 10:30 | `open docs/kindee/event` |
| [design/DESIGN-SUMMARY.md](design/DESIGN-SUMMARY.md) | Look, 4 screens, architecture, score, swaps, MVP scope, **mismatches to settle** | 10:30 | `open docs/kindee/design/DESIGN-SUMMARY.md` |
| [03-kindee-project.md](03-kindee-project.md) | Idea, repos, team, decisions to make first, data, risks | 09:30 | `open docs/kindee/03-kindee-project.md` |
| [11-track-brief-and-team-notes.md](11-track-brief-and-team-notes.md) | SEA Bridge brief + our 27 Nov notes → build and pitch actions | 10:30 | `open docs/kindee/11-track-brief-and-team-notes.md` |
| [05-project-docs-templates.md](05-project-docs-templates.md) | PRD / TRD / flow / design / data / build plan, pre-filled | 10:30 | `open docs/kindee/05-project-docs-templates.md` |
| [10-vibe-coding-prompts.md](10-vibe-coding-prompts.md) | 15 Codex prompts — each role uses its own numbers | All day | `codex` → paste the prompt |
| [04-prompt-pack.md](04-prompt-pack.md) | Tests-first, design, cleanup, judge stress-test, pitch prompts | All day | `codex` → paste the prompt |
| [08-claude-md-and-agents-md.md](08-claude-md-and-agents-md.md) | AGENTS.md additions, CLAUDE.md and PROMPTS.md templates | 11:30 (Role A) | see below |
| [06-security-checklist.md](06-security-checklist.md) | Pre-deploy checks incl. OpenAI spend cap | Before each deploy | `codex` → paste the prompt at the bottom |
| [07-pitch-and-submission.md](07-pitch-and-submission.md) | Rubric, 3-min pitch, deck outline, judge questions, submission checklist | 15:30 | `open docs/kindee/07-pitch-and-submission.md` |
| [templates/](templates/) | `CLAUDE.md`, `.claude/commands/commit-push-pr.md`, `.claude/settings.json` | 11:30 (Role A) | see below |

`open` works on Mac; on Windows use `start`, or just click the file on GitHub.

## Turning on the templates (Role A, once the team agrees)

```bash
cp docs/kindee/templates/CLAUDE.md ./CLAUDE.md
mkdir -p .claude/commands
cp docs/kindee/templates/.claude/settings.json .claude/settings.json
cp docs/kindee/templates/.claude/commands/commit-push-pr.md .claude/commands/
git switch -c setup/agent-docs && git add CLAUDE.md .claude && git commit -m "Add shared Claude Code settings" && git push -u origin HEAD
```

These only affect people who use Claude Code in this repo. Codex reads `AGENTS.md`; it ignores `CLAUDE.md` and `.claude/`.

## Today at a glance

| Time | What | File |
|---|---|---|
| 09:30 | Check in early (credits: first 100). Ask about pre-event code | 03 |
| 10:00–11:00 | Settle mismatches (price cap, score, swap example) + MVP | DESIGN-SUMMARY, 03, 11 |
| 11:00 | Claim roles; everyone runs the setup commands | TEAM-TASKS |
| 11:30 | Scaffold + types merged; everyone starts their own branch | TEAM-TASKS |
| By lunch | Manual logging → score → one swap end to end | 10 (#1–6) |
| By 14:45 | Thai/English text, history, price-cap tests | 10 (#7–10) |
| 15:30 | Feature freeze; pitch workshop; deck placeholders filled | 07 |
| ~16:00 | Cleanup, security, deploy, backup video | 04 §4, 06, 10 (#14) |
| 17:10 | Freeze, rehearse twice, **submit** (deadline 17:30) | 07 |
