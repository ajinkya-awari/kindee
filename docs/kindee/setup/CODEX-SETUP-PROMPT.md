# Prompt: let Codex set up your laptop

Before pasting this you need Node.js and the Codex CLI:
- Windows (PowerShell): `winget install OpenJS.NodeJS.LTS` → reopen PowerShell → `npm install -g @openai/codex`
- Mac (Terminal): `brew install node && npm install -g @openai/codex`

Then open a terminal in the `kindee` folder, run `codex`, sign in with **your own** ChatGPT account, and paste everything below the line.

---

```
Set up this laptop for our team's KinDee hackathon project. Work step by step and show me the real output of each check.

Rules:
- Detect my OS first (Windows or macOS) and use the matching commands.
- Ask before installing anything, and never use Administrator/sudo unless a step truly needs it — tell me why first.
- Never turn off safety or approval prompts, and never print or store secrets.
- If a step needs me (browser login, password, Microsoft Store), stop and tell me exactly what to do.

Steps:
1. If docs/kindee/setup/ is missing, run `git fetch origin` and `git switch docs/hackathon-kit` (the setup files are there until PR #1 is merged).
2. Run the setup script for my OS:
   - Windows: powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1
   - macOS:   bash docs/kindee/setup/setup-mac.sh
   It installs Git, Node.js LTS, GitHub CLI and Codex if missing, sets my git name/email, logs me in to GitHub and Codex,
   adds the superpowers plugin and the context7 and playwright MCP servers to Codex, and creates start shortcuts.
   The login steps open a browser — wait for me.
3. If any step fails, find the cause, fix it, and re-run only that step.
4. Verify and show me: git --version, node --version, gh auth status, codex --version, codex login status,
   codex mcp list (context7 and playwright present), and the superpowers plugin is enabled.
5. If package.json exists, run npm ci and npm test and show the result. If not, tell me the app scaffold isn't pushed yet.
6. Finish with a short checklist of what is installed, what you skipped and why, and tell me to restart Codex
   (type /quit, then start it again with the shortcut) so the plugin and MCP servers load.
7. Then open docs/kindee/TEAM-TASKS.md and tell me what my role's first task and branch name are once I tell you my role (A, B, C or D).
```
