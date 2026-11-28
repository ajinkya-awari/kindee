---
description: Commit the current work, push the branch and open a pull request
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git branch:*), Bash(git switch:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(gh pr create:*), Bash(gh pr view:*), Bash(npm test:*), Bash(npx tsc:*)
---

## Context
- Branch: !`git branch --show-current`
- Status: !`git status --short`
- Changes: !`git diff HEAD --stat`
- Recent commits: !`git log --oneline -5`

## Task
1. If the branch is `main`, create a short feature branch first (`feature/<topic>`). Never push to `main`.
2. Run `npm test` and `npx tsc --noEmit`. If either fails, stop and report the failure.
3. Stage only the files that belong to this change (no `.env*`, no build output) and commit with a clear one-line message.
4. Push with `git push -u origin HEAD`.
5. Open a PR into `main` with: what changed, the checks that ran (real output), known gaps. Return the PR link.
