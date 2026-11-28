# Laptop Setup (every teammate)

**Fastest:** follow [START-PROMPT.md](START-PROMPT.md) — one Codex prompt that installs everything, plans your first task, builds it and opens a PR.

One-time setup takes about 10 minutes. After that, one command (or a Desktop shortcut) starts each work session.
Everyone uses **their own** GitHub, ChatGPT/Codex and (optional) Claude accounts.

## Step 1 — Get the repo (copy these lines)

**Windows** — open **PowerShell** (Start menu → type "PowerShell"):
```powershell
winget install --id Git.Git -e ; winget install --id GitHub.cli -e
# close and reopen PowerShell, then:
gh auth login --hostname github.com --git-protocol https --web
cd $HOME ; gh repo clone ajinkya-awari/kindee ; cd kindee
```

**Mac** — open **Terminal** (needs Homebrew from https://brew.sh):
```bash
brew install git gh
gh auth login --hostname github.com --git-protocol https --web
cd ~ && gh repo clone ajinkya-awari/kindee && cd kindee
```


## Step 2 — Run the setup script (installs everything, safe to re-run)

**Windows:**
```powershell
powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1
# add  -WithClaude  at the end to also install Claude Code
```

**Mac:**
```bash
bash docs/kindee/setup/setup-mac.sh
# add  --with-claude  at the end to also install Claude Code
```

It installs Git, Node.js LTS, GitHub CLI and the Codex CLI; sets your git name/email; logs you in to GitHub and Codex
(browser opens); adds the **superpowers** plugin and the **context7** + **playwright** MCP servers to Codex;
runs `npm ci` once the app exists; and creates start shortcuts.

**Or let Codex do it:** install Node + Codex first (`winget install OpenJS.NodeJS.LTS` / `brew install node`, then
`npm install -g @openai/codex`), run `codex` inside the `kindee` folder and paste the prompt in
[CODEX-SETUP-PROMPT.md](CODEX-SETUP-PROMPT.md).

## Step 3 — Start a work session (every time)

| | Codex | Claude Code | Continue last session |
|---|---|---|---|
| **Windows** | Double-click **"KinDee - codex"** on the Desktop, or `powershell -ExecutionPolicy Bypass -File docs\kindee\setup\start-windows.ps1` | `... start-windows.ps1 -Tool claude` | add `-Resume` |
| **Mac** | `kindee-codex` | `kindee-claude` | `kindee-codex resume` / `kindee-claude resume` |

The start script goes to the repo, fetches, pulls `main` if you're on it (never touches your own branch), shows your
changed files, then opens Codex or Claude Code.

## Restarting Codex or Claude Code

| | Windows / Mac |
|---|---|
| Quit Codex CLI | `/quit` (or Ctrl+C twice) |
| Quit Claude Code | `/exit` |
| Pick up where you left off | `codex resume --last` · `claude --continue` |
| ChatGPT / Codex desktop app | Quit fully (Mac Cmd+Q, Windows right-click tray icon → Quit), then reopen |

Restart after installing plugins or MCP servers so they load. In Codex, type `/mcp` to check context7 and playwright are listed.

## Troubleshooting: Codex says `ENOTFOUND registry.npmjs.org`, `EPERM`, or "read-only"

Codex's default sandbox blocks the internet and the npm cache. The setup script fixes this (step 5/7) by adding to
`~/.codex/config.toml`: edit the repo, ask before risky actions, internet on, npm cache writable — **not** full access.

- **Permissions only apply to NEW sessions.** Quit the stuck chat and start a new one (`kindee-codex`, or the
  "KinDee - codex" shortcut). Typing "proceed" in the old chat will keep failing.
- Use Codex **in the terminal or VS Code**. If the ChatGPT app's Codex stays read-only, switch to the terminal.
- Didn't run the setup script? Start Codex once with the settings on the command line:
  ```bash
  codex --sandbox workspace-write -c sandbox_workspace_write.network_access=true -c 'sandbox_workspace_write.writable_roots=["'$HOME'/.npm"]'
  ```
  (Windows: replace the last path with `%LOCALAPPDATA%/npm-cache`.)
- Check in Codex with `/status`: sandbox should be **workspace-write** with network **enabled**.

