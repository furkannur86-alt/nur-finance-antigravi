# NUR Finance — Windows Development Machine Optimization
# Run once as admin: powershell -ExecutionPolicy Bypass -File .swarm/optimize-windows.ps1
#
# Configures this laptop as a dedicated NUR Finance development machine.

$ErrorActionPreference = "Continue"

Write-Host "`n=== NUR Finance — Windows Dev Machine Setup ===" -ForegroundColor Cyan

# ── 1. Environment Variables ──────────────────────────────────────────────────
Write-Host "`n[1] Environment Variables" -ForegroundColor Yellow

$envVars = @{
    "NUR_PROJECT_ROOT"    = "C:\Users\Windows 11\Desktop\nur-finance-antigravi"
    "OLLAMA_HOST"         = "http://localhost:11434"
    "OLLAMA_MODELS"       = "$env:USERPROFILE\.ollama\models"
    "OPENCODE_MODEL"      = "ollama/qwen2.5-coder:3b"
    "NODE_OPTIONS"        = "--max-old-space-size=4096"
    "NEXT_TELEMETRY_DISABLED" = "1"
}

foreach ($kv in $envVars.GetEnumerator()) {
    $current = [Environment]::GetEnvironmentVariable($kv.Key, 'User')
    if ($current -ne $kv.Value) {
        [Environment]::SetEnvironmentVariable($kv.Key, $kv.Value, 'User')
        Write-Host "  Set $($kv.Key) = $($kv.Value)" -ForegroundColor Green
    } else {
        Write-Host "  $($kv.Key) already set" -ForegroundColor DarkGray
    }
}

# ── 2. PATH additions ────────────────────────────────────────────────────────
Write-Host "`n[2] PATH Updates" -ForegroundColor Yellow

$pathAdditions = @(
    "$env:USERPROFILE\.local\bin",
    "$env:USERPROFILE\AppData\Local\Programs\Microsoft VS Code\bin"
)

$currentPath = [Environment]::GetEnvironmentVariable('PATH', 'User')
foreach ($dir in $pathAdditions) {
    if ($currentPath -notlike "*$dir*") {
        $currentPath = "$currentPath;$dir"
        Write-Host "  Added to PATH: $dir" -ForegroundColor Green
    }
}
[Environment]::SetEnvironmentVariable('PATH', $currentPath, 'User')

# ── 3. Git config ────────────────────────────────────────────────────────────
Write-Host "`n[3] Git Configuration" -ForegroundColor Yellow

git config --global user.name "NUR Finance Swarm"
git config --global user.email "furkan.nur.86@gmail.com"
git config --global core.autocrlf true
git config --global init.defaultBranch main
git config --global push.autoSetupRemote true
Write-Host "  Git configured" -ForegroundColor Green

# ── 4. Performance: reduce RAM usage ─────────────────────────────────────────
Write-Host "`n[4] Performance Optimization (8GB RAM)" -ForegroundColor Yellow

# Ollama: limit to 1 concurrent model
$ollamaEnv = "$env:USERPROFILE\.ollama"
if (-not (Test-Path $ollamaEnv)) { New-Item -ItemType Directory -Force $ollamaEnv | Out-Null }

# Set Ollama to use fewer threads (save RAM for Node.js)
[Environment]::SetEnvironmentVariable("OLLAMA_NUM_PARALLEL", "1", 'User')
[Environment]::SetEnvironmentVariable("OLLAMA_MAX_LOADED_MODELS", "1", 'User')
Write-Host "  Ollama: max 1 model loaded, 1 parallel request" -ForegroundColor Green

# npm cache clean isn't needed regularly but note it
Write-Host "  Tip: 'npm cache clean --force' if disk space is tight" -ForegroundColor DarkGray

# ── 5. Windows Developer Mode ────────────────────────────────────────────────
Write-Host "`n[5] Developer Settings" -ForegroundColor Yellow

try {
    $devMode = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock" -Name AllowDevelopmentWithoutDevLicense -ErrorAction Stop
    if ($devMode.AllowDevelopmentWithoutDevLicense -eq 1) {
        Write-Host "  Developer mode already enabled" -ForegroundColor Green
    } else {
        Write-Host "  Enable Developer Mode: Settings > Update > For Developers" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  Check Developer Mode: Settings > Update > For Developers" -ForegroundColor Yellow
}

# ── 6. PowerShell profile ────────────────────────────────────────────────────
Write-Host "`n[6] PowerShell Profile" -ForegroundColor Yellow

$profileContent = @'
# NUR Finance Development Environment
$env:NUR_PROJECT_ROOT = "C:\Users\Windows 11\Desktop\nur-finance-antigravi"
$env:OLLAMA_HOST = "http://localhost:11434"
$env:OPENCODE_MODEL = "ollama/qwen2.5-coder:3b"

function nur { Set-Location $env:NUR_PROJECT_ROOT }
function swarm-status { node "$env:NUR_PROJECT_ROOT\.swarm\orchestrator.mjs" --status }
function swarm-daemon { node "$env:NUR_PROJECT_ROOT\.swarm\orchestrator.mjs" --daemon }
function swarm-task($desc) { node "$env:NUR_PROJECT_ROOT\.swarm\orchestrator.mjs" --task $desc }
function ai { aider --model ollama_chat/qwen2.5-coder:3b --no-auto-commits }

Write-Host "NUR Finance Dev Environment loaded. Type 'nur' to go to project." -ForegroundColor DarkCyan
'@

$profileDir = Split-Path $PROFILE -Parent
if (-not (Test-Path $profileDir)) { New-Item -ItemType Directory -Force $profileDir | Out-Null }
if (-not (Test-Path $PROFILE)) {
    Set-Content -Path $PROFILE -Value $profileContent -Encoding UTF8
    Write-Host "  Created PowerShell profile with NUR shortcuts" -ForegroundColor Green
} else {
    $existing = Get-Content $PROFILE -Raw -ErrorAction SilentlyContinue
    if ($existing -notmatch "NUR Finance") {
        Add-Content -Path $PROFILE -Value "`n$profileContent" -Encoding UTF8
        Write-Host "  Added NUR shortcuts to existing profile" -ForegroundColor Green
    } else {
        Write-Host "  Profile already has NUR shortcuts" -ForegroundColor DarkGray
    }
}

# ── Done ──────────────────────────────────────────────────────────────────────
Write-Host "`n=== Setup Complete ===" -ForegroundColor Green
Write-Host "  Restart terminal or run: . `$PROFILE" -ForegroundColor Yellow
Write-Host "  Then: nur → ai → start coding!" -ForegroundColor Yellow
Write-Host ""
