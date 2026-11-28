# AGENTS.md, CLAUDE.md and PROMPTS.md Templates

The "Boris Cherny's CLAUDE.md" and "Claude Folder Setup" pages linked in `AI prompt.md` are behind a sign-up form,
so these templates follow OpenAI's Codex best-practices guide and Anthropic's Claude Code guidance instead.

**Key rules from both:** keep it short and specific; put commands and checks in it; add a rule only after the agent
repeats a mistake; one file at the repo root, more specific ones in subfolders if needed.

---

## AGENTS.md (Codex reads this) — additions for the kindee repo

The repo already has an `AGENTS.md`. Add a short build section once the app is scaffolded:

```markdown
## Build and checks
- Install: `npm ci` · Dev: `npm run dev` · Test: `npm test` · Types: `npx tsc --noEmit` · Build: `npm run build`
- Run the tests and type check before every commit. Paste the actual output in your summary.

## Code rules
- Scoring, price checks and swap rules live in `lib/` as pure functions with tests. UI never re-implements them.
- Prices are integer satang. Dates use Asia/Bangkok.
- The OpenAI key is server-side only (`app/api/*`). Never import it in client components.
- Validate model output against the catalogue before returning it.
- No silent fallbacks: show the user when a dish is unmatched or the API failed.

## Scope today
- Core first: manual logging → score → one swap. Barcode/voice only after the core passes.
```

## CLAUDE.md (Claude Code reads this)

Point it at the same rules so both agents agree:

```markdown
# KinDee
Read AGENTS.md first — it is the source of truth for build commands and code rules.
- Codex does most of the implementation (it is judged). Claude helps with setup, git, deploys, debugging and the deck.
- Before deploying: run the checklist in docs/hackathon-kit/06-security-checklist.md.
```

## PROMPTS.md (for the "Use of Codex" score)

Create in the repo root during the first hour and add 3–5 real entries during the day:

```markdown
# How we used Codex

## 1. <Short title, e.g. "Inclusive 10% price cap, tests first">
- **Prompt:** <exact prompt given to Codex>
- **What Codex changed:** <files, one line each>
- **Check:** <test command and actual result, e.g. "npm test — 14 passed">
- **Commit:** <link>
- **What we reviewed / corrected:** <one line>
```
