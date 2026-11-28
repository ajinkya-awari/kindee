#!/usr/bin/env bash
# Start a KinDee work session on macOS: go to the repo, sync, show status, open Codex (or Claude Code).
#   bash docs/kindee/setup/start-mac.sh                 # Codex
#   bash docs/kindee/setup/start-mac.sh claude          # Claude Code
#   bash docs/kindee/setup/start-mac.sh codex resume    # continue your last session
TOOL="${1:-codex}"; MODE="${2:-}"
REPO="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$REPO" || exit 1

git fetch --quiet origin
BRANCH="$(git branch --show-current)"
[ "$BRANCH" = "main" ] && git pull --ff-only --quiet

printf '\n\033[36mKinDee  |  branch: %s  |  tool: %s\033[0m\n' "$BRANCH" "$TOOL"
git status --short
echo "Your task list: docs/kindee/TEAM-TASKS.md"; echo

case "$TOOL" in
  codex)  [ "$MODE" = "resume" ] && exec codex resume --last || exec codex ;;
  claude) [ "$MODE" = "resume" ] && exec claude --continue  || exec claude ;;
  *) echo "Usage: start-mac.sh [codex|claude] [resume]"; exit 1 ;;
esac
