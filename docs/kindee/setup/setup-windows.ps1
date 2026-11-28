# KinDee laptop setup for Windows 10/11.
# Run in PowerShell (normal user, not Administrator) from the kindee folder:
#   powershell -ExecutionPolicy Bypass -File docs\kindee\setup\setup-windows.ps1
# Add -WithClaude to also install Claude Code.
# Safe to run again: it skips anything already installed.

param([switch]$WithClaude)

function Have($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }
function Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
              [Environment]::GetEnvironmentVariable("Path", "User") + ";" +
              (Join-Path $env:APPDATA "npm") + ";" + (Join-Path $HOME ".local\bin")
}
function Run($label, [scriptblock]$block) {
  & $block
  if ($LASTEXITCODE -ne 0) { Write-Host "    ($($label): skipped or already done)" -ForegroundColor DarkYellow }
}

$repo = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $PSScriptRoot))

Step "1/7 Tools (Git, Node.js LTS, GitHub CLI)"
if (-not (Have winget)) { Write-Host "winget is missing: install 'App Installer' from the Microsoft Store, then run this again." -ForegroundColor Red; exit 1 }
foreach ($a in @(@{cmd = "git"; id = "Git.Git"}, @{cmd = "node"; id = "OpenJS.NodeJS.LTS"}, @{cmd = "gh"; id = "GitHub.cli"})) {
  if (Have $a.cmd) { Write-Host "    OK  $($a.cmd)" }
  else {
    Write-Host "    Installing $($a.id)..."
    winget install --id $a.id -e --silent --accept-source-agreements --accept-package-agreements
    Refresh-Path
  }
}

Step "2/7 Codex CLI"
if (Have codex) { Write-Host "    OK  codex" } else { npm install -g @openai/codex; Refresh-Path }
if ($WithClaude) {
  if (Have claude) { Write-Host "    OK  claude" }
  else { Write-Host "    Installing Claude Code (official installer)..."; Invoke-RestMethod https://claude.ai/install.ps1 | Invoke-Expression; Refresh-Path }
}

Step "3/7 Git identity"
if (-not (git config --global user.name)) { git config --global user.name (Read-Host "    Your name for git commits") }
if (-not (git config --global user.email)) { git config --global user.email (Read-Host "    Your GitHub email (or GitHub noreply address)") }
git config --global init.defaultBranch main
Write-Host "    $(git config --global user.name) <$(git config --global user.email)>"

Step "4/7 Logins (a browser window opens for each one that is missing)"
gh auth status *> $null
if ($LASTEXITCODE -ne 0) { gh auth login --hostname github.com --git-protocol https --web }
gh auth setup-git
codex login status *> $null
if ($LASTEXITCODE -ne 0) { codex login }

Step "5/7 Codex permissions, plugins and MCP servers (same as the team lead's setup)"
# Codex's default sandbox blocks the internet and the npm cache, so npm install fails (ENOTFOUND / EPERM).
# Allow: edit this repo, ask before risky actions, internet on, npm cache writable. NOT full access.
$codexDir = Join-Path $HOME ".codex"; New-Item -ItemType Directory -Force -Path $codexDir | Out-Null
$cfg = Join-Path $codexDir "config.toml"
if (-not (Test-Path $cfg)) { New-Item -ItemType File -Path $cfg | Out-Null }
$old = Get-Content $cfg -Raw
if ($old -notmatch "sandbox_workspace_write") {
  Copy-Item $cfg "$cfg.bak-kindee"
  $npmCache = (Join-Path $env:LOCALAPPDATA "npm-cache") -replace '\\', '/'
  $new = "sandbox_mode = `"workspace-write`"`napproval_policy = `"on-request`"`n`n" + $old +
         "`n[sandbox_workspace_write]`nnetwork_access = true`nwritable_roots = [`"$npmCache`"]`n"
  [IO.File]::WriteAllText($cfg, $new)
  Write-Host "    Codex permissions set (backup: $cfg.bak-kindee)"
} else { Write-Host "    OK  Codex permissions already set" }
Run "superpowers" { codex plugin add superpowers@openai-curated }
Run "context7"    { codex mcp add context7 --url https://mcp.context7.com/mcp }
Run "playwright"  { codex mcp add playwright -- npx -y "@playwright/mcp@latest" }

Step "6/7 Project dependencies"
Set-Location $repo
git fetch --quiet origin
if (Test-Path "package.json") { npm ci } else { Write-Host "    No package.json yet (Role A pushes the scaffold around 11:30). Run 'npm ci' after pulling." }

Step "7/7 Desktop shortcuts"
$desktop = [Environment]::GetFolderPath("Desktop")
$shell = New-Object -ComObject WScript.Shell
$tools = @("codex")
if (Have claude) { $tools += "claude" }
foreach ($t in $tools) {
  $lnk = $shell.CreateShortcut((Join-Path $desktop "KinDee - $t.lnk"))
  $lnk.TargetPath = "powershell.exe"
  $lnk.Arguments = "-NoExit -ExecutionPolicy Bypass -File `"$repo\docs\kindee\setup\start-windows.ps1`" -Tool $t"
  $lnk.WorkingDirectory = $repo
  $lnk.Save()
  Write-Host "    Created 'KinDee - $t' on your Desktop"
}

Step "Done"
Write-Host "    git:   $(git --version)"
Write-Host "    node:  $(node --version)"
Write-Host "    gh:    $((gh --version | Select-Object -First 1))"
Write-Host "    codex: $(codex --version)"
if (Have claude) { Write-Host "    claude: $(claude --version)" }
Write-Host "`nStart working: double-click 'KinDee - codex' on your Desktop, or run:"
Write-Host "    powershell -ExecutionPolicy Bypass -File `"$repo\docs\kindee\setup\start-windows.ps1`""
