#!/usr/bin/env bash
# KinDee laptop setup for macOS. Run from the kindee folder:
#   bash docs/kindee/setup/setup-mac.sh            # add --with-claude to also install Claude Code
# Safe to run again: it skips anything already installed.
set -uo pipefail

WITH_CLAUDE=0; [ "${1:-}" = "--with-claude" ] && WITH_CLAUDE=1
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
have() { command -v "$1" >/dev/null 2>&1; }
step() { printf '\n\033[36m==> %s\033[0m\n' "$1"; }
run()  { "$@" || echo "    ($1 $2: skipped or already done)"; }

step "1/7 Homebrew, Git, Node.js, GitHub CLI"
if ! have brew; then
  echo "    Homebrew not found. Install it from https://brew.sh (needs your password), then run this again."; exit 1
fi
eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv)"
for pkg in git node gh; do have "$pkg" && echo "    OK  $pkg" || brew install "$pkg"; done

step "2/7 Codex CLI"
have codex && echo "    OK  codex" || npm install -g @openai/codex
if [ $WITH_CLAUDE -eq 1 ]; then
  have claude && echo "    OK  claude" || curl -fsSL https://claude.ai/install.sh | bash
fi

step "3/7 Git identity"
[ -z "$(git config --global user.name)" ]  && { read -rp "    Your name for git commits: " n; git config --global user.name "$n"; }
[ -z "$(git config --global user.email)" ] && { read -rp "    Your GitHub email (or noreply address): " e; git config --global user.email "$e"; }
git config --global init.defaultBranch main
echo "    $(git config --global user.name) <$(git config --global user.email)>"

step "4/7 Logins (a browser opens for each one that is missing)"
gh auth status >/dev/null 2>&1 || gh auth login --hostname github.com --git-protocol https --web
gh auth setup-git
codex login status >/dev/null 2>&1 || codex login

step "5/7 Codex permissions, plugins and MCP servers"
# Codex's default sandbox blocks the internet and ~/.npm, so npm install fails (ENOTFOUND / EPERM).
# Allow: edit this repo, ask before risky actions, internet on, npm cache writable. NOT full access.
CFG="$HOME/.codex/config.toml"; mkdir -p "$HOME/.codex"; touch "$CFG"
if ! grep -q "sandbox_workspace_write" "$CFG"; then
  cp "$CFG" "$CFG.bak-kindee" 2>/dev/null
  { printf 'sandbox_mode = "workspace-write"\napproval_policy = "on-request"\n\n'; cat "$CFG.bak-kindee";
    printf '\n[sandbox_workspace_write]\nnetwork_access = true\nwritable_roots = ["%s/.npm"]\n' "$HOME"; } > "$CFG"
  echo "    Codex permissions set (backup: $CFG.bak-kindee)"
else
  echo "    OK  Codex permissions already set"
fi
run codex plugin add superpowers@openai-curated
run codex mcp add context7 --url https://mcp.context7.com/mcp
run codex mcp add playwright -- npx -y @playwright/mcp@latest

step "6/7 Project dependencies"
cd "$REPO" && git fetch --quiet origin
if [ -f package.json ]; then npm ci; else echo "    No package.json yet (Role A pushes the scaffold ~11:30). Run 'npm ci' after pulling."; fi

step "7/7 Terminal shortcuts (kindee-codex, kindee-claude)"
PROFILE="$HOME/.zprofile"
if ! grep -q "kindee-codex" "$PROFILE" 2>/dev/null; then
  {
    echo ""
    echo "# KinDee shortcuts"
    echo "alias kindee-codex='bash \"$REPO/docs/kindee/setup/start-mac.sh\" codex'"
    echo "alias kindee-claude='bash \"$REPO/docs/kindee/setup/start-mac.sh\" claude'"
  } >> "$PROFILE"
  echo "    Added. Open a new terminal tab, then type: kindee-codex"
else
  echo "    Already set up"
fi

step "Done"
echo "    git:   $(git --version)"; echo "    node:  $(node --version)"
echo "    gh:    $(gh --version | head -1)"; echo "    codex: $(codex --version)"
have claude && echo "    claude: $(claude --version)"
echo; echo "Start working: open a new terminal tab and type  kindee-codex"
