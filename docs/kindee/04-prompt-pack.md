# KinDee Hackathon Prompt Pack

Curated from a 274-entry prompt library (reviewed 28 Nov 2026).
Only items that help today's build, demo or pitch are kept, rewritten for KinDee.
Paste these into **Codex** (build/review) — log the good ones in `PROMPTS.md` for the "Use of Codex" score.

---

## 1. Build: spec + tests first ("software factory")

From the YC "AI-first startup" notes: humans write the spec and the tests, the agent writes the code until tests pass. This is the strongest *Use of Codex* story.

```
Read README.md and AGENTS.md. Write failing tests first for lib/swaps.ts:
- the inclusive 10% cap: ฿60 original → ฿66.00 qualifies, ฿66.01 does not
- unknown price → not budget-qualified
- different dish family → not a candidate
- a swap must reduce sodium or sugar without increasing the other
Use integer satang. Then implement until all tests pass. Show the test output.
```

---

## 2. Design: avoid the "generic AI app" look

From the `<frontend_aesthetics>` prompt (same idea as the frontend-design plugin):

```
Before writing UI code for KinDee, commit to one aesthetic direction:
- What problem does this screen solve, and for whom? (Nok, Bangkok office worker, on her phone at lunch)
- What tone? Pick one lane (e.g. warm Thai street-food editorial) and go all-in.
- What is the ONE thing a judge will remember about this screen?
Rules: a distinctive display font + refined body font (no Inter/Roboto/Arial/system default),
one dominant palette with sharp accents in CSS variables, no purple-gradient-on-white,
one orchestrated page-load animation instead of many hover effects, mobile-first.
Thai and English text must both render well.
```

---

## 3. Security check before deploying (pick the ones that apply)

Trimmed from the "Security prompts" and "SaaS pre-launch" checklists — KinDee has no auth or payments, so skip those.

```
Audit this app before we deploy:
1. Identify exposed secrets, API keys and insecure configs. The OpenAI key must stay server-side only.
2. Check /api/interpret: input size limit, timeout, rate limiting, and validation of the model's
   output against the catalogue before returning it.
3. Check input validation on meal quantities and prices.
4. Confirm .env files are gitignored and nothing secret is in the repo history.
List each issue with file:line and a fix.
```

---

## 4. Clean up AI-written code before submission (judges read the repo)

From "If you're about to launch a vibe-coded app" — run as separate Codex tasks, one at a time, ~16:00:

```
Find every "any"/weak type the AI left as a placeholder and replace it with a real type. Run tsc after each batch.
```
```
Find try/catch blocks that silently swallow errors or fall back to defaults that hide failures.
Keep only real boundaries (API timeout → manual entry fallback, user-facing errors). No silent fallbacks.
```
```
Remove AI artifacts: stubs, placeholder logic, TODOs we won't do today, and comments that narrate edit history.
Keep a comment only if it explains WHY the code exists.
```
```
Find duplicated logic (scoring, price checks) and consolidate into lib/ only where it genuinely simplifies.
```

---

## 5. Test after deploying

From the "production-level project" checklist:

- [ ] Open the Vercel URL on a phone and a laptop
- [ ] Turn off Wi-Fi / block the API: manual entry still works
- [ ] Slow network (Chrome DevTools → Slow 4G): loading states show
- [ ] Console + network tab: no errors
- [ ] Environment variables set in Vercel, not hard-coded
- [ ] README has run instructions, data sources and licences, and the Codex contribution

---

## 6. Pressure-test the idea (do this at 10:30, before building)

From the "honest feedback" and "Devil's Advocate" prompts:

```
Act as a hackathon judge scoring KinDee on: real-world impact, innovation, use of Codex,
technical implementation, pitch (20% each). Do not agree by default — find the weakest point first.
If something won't work in 6 hours, say so in the first sentence.
What are the 3 questions a judge is most likely to ask, and where is our weakest evidence?
```

---

## 7. Pitch (3 min + 2 min Q&A): Patrick Winston's MIT framework

**Opening (first 20 seconds):**
```
Act as a presentation coach using Patrick Winston's framework. Write the opening for a 3-minute
hackathon pitch of KinDee. Start with an empowerment promise ("by the end you'll see how Nok cuts
her daily sugar by half without paying more"), not a joke or "thank you". Cut everything that
doesn't serve the promise.
```

**Slide check:**
```
Audit our slides for Winston's slide crimes: too many slides, too many words, font under 40pt,
reading slides aloud, clutter/logos, "Thank you"/"Questions?" as the final slide.
Give a fix for each. Redesign the final slide as a "contributions" slide (what we built, impact, how Codex helped).
```

**Make it memorable (Winston's Star):**
```
Apply Winston's Star to KinDee: Symbol (one visual, e.g. a Thai tea glass going from full sugar to half),
Slogan (repeatable in one breath), Surprise (a counterintuitive fact, e.g. most Thais exceed the WHO sodium limit),
Salient idea (just one), Story (Nok's lunch).
```

---

## Not useful today / be careful

| Item in the file | Why skip |
|---|---|
| claude-mem link → `nicholasgasior/claude-mem` | **That repo does not exist (404).** The real one is `thedotmack/claude-mem`. Don't install from bad links. |
| OmniRoute, free-claude-code, 9router, claude-code-router | Third-party AI gateways/proxies that route your keys and traffic |
| github-activity-generator | Fakes commit history — judges review commits |
| Automaton / "AI with its own wallet" | Self-replicating agent experiment, unrelated |
| RuFlow / 60-agent swarms, agency-agents | Too heavy for a 6-hour build |
| Instagram/UGC, trading, job search, fitness, books, quotes | Unrelated to the hackathon |
| Startup India/DPIIT funding prompts | India-specific; this event is about Thailand |
