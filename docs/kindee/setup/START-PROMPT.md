# Start Prompt: install, plan, build, upload

One prompt that sets up your laptop and takes your first task all the way to a pull request.
Run it on **your own laptop with your own Codex account**.

## Before pasting (one-time)

**Windows (PowerShell):**
```powershell
winget install OpenJS.NodeJS.LTS ; winget install Git.Git ; winget install GitHub.cli
# close and reopen PowerShell, then:
npm install -g @openai/codex
gh auth login --web
cd $HOME ; gh repo clone ajinkya-awari/kindee ; cd kindee ; codex
```

**Mac (Terminal):**
```bash
brew install node git gh && npm install -g @openai/codex
gh auth login --web
cd ~ && gh repo clone ajinkya-awari/kindee && cd kindee && codex
```

## Paste into Codex (change only the first line)

```
My role is: <A, B, C or D>

You are helping me on our team's KinDee hackathon project (this repo). Do these steps in order, show me the real output of every check, and stop to ask me whenever you need a login, password or decision.

1. SETUP
   - Run the setup script for my OS:
     Windows: powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1
     Mac:     bash docs/kindee/setup/setup-mac.sh
   - It installs the tools, logs me in to GitHub and Codex (browser opens, wait for me), and adds the superpowers plugin plus the context7 and playwright MCP servers. Fix anything that fails and re-run only that step.
   - Verify: git, node, gh auth status, codex login status, codex mcp list.

2. UNDERSTAND
   - Read AGENTS.md, README.md, docs/kindee/TEAM-TASKS.md and docs/kindee/design/DESIGN-SUMMARY.md.
   - Tell me in 5 lines: my role's files, my first task, its branch name, and its prompt number in docs/kindee/10-vibe-coding-prompts.md.
   - Only edit files my role owns. If I need a change elsewhere, tell me who owns it.

3. PLAN (superpowers)
   - Use the superpowers writing-plans skill to write a short plan for my first task: files to change, tests to write first, and how we'll check it's done.
   - Show me the plan and wait for my "go".

4. BUILD
   - git switch main && git pull --ff-only, then create my task branch.
   - Follow the plan with the superpowers test-driven-development skill: failing test first, then code, until tests pass.
   - Run npm test and npx tsc --noEmit (once package.json exists) and show the output.

5. UPLOAD
   - Commit only my files with a clear message, git push -u origin HEAD, and open a pull request into main with gh pr create, listing what changed and the real test output.
   - Give me the PR link to post in the team chat.
   - Add one entry to PROMPTS.md (the prompt, what changed, test result, commit link) in the same PR.

Rules: never commit .env files, API keys or personal files; never push to main directly; never turn off approval prompts; don't edit files owned by another role.
```

## Notes

- If Codex reports `ENOTFOUND`, `EPERM` or "read-only": the setup script fixes Codex's permissions, but only for **new** sessions — type `/quit`, start Codex again, and paste the prompt again. See [README.md → Troubleshooting](README.md#troubleshooting-codex-says-enotfound-registrynpmjsorg-eperm-or-read-only).

- Until Role A pushes the app scaffold (~11:30), tests can't run yet — Codex will say so and can still write the plan.
- After restarting Codex later, use the "KinDee - codex" Desktop shortcut (Windows) or `kindee-codex` (Mac), then `codex resume --last` to continue.
- For your next tasks, just tell Codex: "Next task for my role — plan it with writing-plans, build it test-first, then upload it as a PR."
