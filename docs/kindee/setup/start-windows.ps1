# Start a KinDee work session on Windows: go to the repo, sync, show status, open Codex (or Claude Code).
#   powershell -ExecutionPolicy Bypass -File docs\kindee\setup\start-windows.ps1            # Codex
#   powershell -ExecutionPolicy Bypass -File docs\kindee\setup\start-windows.ps1 -Tool claude
#   ... -Resume    continue your last session instead of starting a new one

param([ValidateSet("codex", "claude")][string]$Tool = "codex", [switch]$Resume)

$repo = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))
Set-Location $repo

git fetch --quiet origin
$branch = git branch --show-current
if ($branch -eq "main") { git pull --ff-only --quiet }

Write-Host "`nKinDee  |  branch: $branch  |  tool: $Tool" -ForegroundColor Cyan
git status --short
Write-Host "Your task list: docs\kindee\TEAM-TASKS.md`n"

if ($Tool -eq "codex") {
  if ($Resume) { codex resume --last } else { codex }
} else {
  if ($Resume) { claude --continue } else { claude }
}
