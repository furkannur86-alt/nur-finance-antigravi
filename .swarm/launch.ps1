# NUR Finance AI Swarm — One-Click Launcher
# Double-click the desktop shortcut or run:
#   powershell -ExecutionPolicy Bypass -File ".swarm\launch.ps1"
#
# This script starts everything needed for autonomous AI coding:
#   1. Ollama LLM backend
#   2. Swarm communication bridge
#   3. VS Code with project + extensions
#   4. Swarm orchestrator in daemon mode

param(
    [switch]$NoBrowser,
    [switch]$DaemonOnly
)

$ErrorActionPreference = "Continue"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

# ── Colors ────────────────────────────────────────────────────────────────────
function Banner {
    Write-Host ""
    Write-Host "  ███╗   ██╗██╗   ██╗██████╗     ███████╗██╗    ██╗ █████╗ ██████╗ ███╗   ███╗" -ForegroundColor Cyan
    Write-Host "  ████╗  ██║██║   ██║██╔══██╗    ██╔════╝██║    ██║██╔══██╗██╔══██╗████╗ ████║" -ForegroundColor Cyan
    Write-Host "  ██╔██╗ ██║██║   ██║██████╔╝    ███████╗██║ █╗ ██║███████║██████╔╝██╔████╔██║" -ForegroundColor Cyan
    Write-Host "  ██║╚██╗██║██║   ██║██╔══██╗    ╚════██║██║███╗██║██╔══██║██╔══██╗██║╚██╔╝██║" -ForegroundColor Cyan
    Write-Host "  ██║ ╚████║╚██████╔╝██║  ██║    ███████║╚███╔███╔╝██║  ██║██║  ██║██║ ╚═╝ ██║" -ForegroundColor Cyan
    Write-Host "  ╚═╝  ╚═══╝ ╚═════╝ ╚═╝  ╚═╝    ╚══════╝ ╚══╝╚══╝ ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝     ╚═╝" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  24/7 Autonomous AI Coding Infrastructure" -ForegroundColor Yellow
    Write-Host "  Hardware: 8GB RAM | CPU inference | Optimized 3B models" -ForegroundColor DarkGray
    Write-Host ""
}

Banner

# ── Reload PATH ───────────────────────────────────────────────────────────────
$env:PATH = [Environment]::GetEnvironmentVariable('PATH','Machine') + ';' + [Environment]::GetEnvironmentVariable('PATH','User')

# ── 1. Ollama ─────────────────────────────────────────────────────────────────
Write-Host "[1/4] Ollama LLM Backend..." -ForegroundColor Yellow

$ollamaRunning = $false
try {
    $r = Invoke-RestMethod "http://localhost:11434/api/tags" -TimeoutSec 3 -ErrorAction Stop
    $ollamaRunning = $true
    $models = ($r.models | ForEach-Object { $_.name }) -join ", "
    Write-Host "  Already running. Models: $models" -ForegroundColor Green
} catch {
    Write-Host "  Starting ollama serve..." -ForegroundColor White
    Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Minimized -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 3
    try {
        Invoke-RestMethod "http://localhost:11434/api/tags" -TimeoutSec 5 -ErrorAction Stop | Out-Null
        $ollamaRunning = $true
        Write-Host "  Started!" -ForegroundColor Green
    } catch {
        Write-Host "  Could not start. Run manually: ollama serve" -ForegroundColor Red
    }
}

# Pull models if missing
if ($ollamaRunning) {
    $needed = @("qwen2.5-coder:3b", "qwen2.5:3b")
    foreach ($model in $needed) {
        $tags = (Invoke-RestMethod "http://localhost:11434/api/tags" -ErrorAction SilentlyContinue).models.name
        $shortName = $model.Split(":")[0]
        if ($tags -notmatch [regex]::Escape($shortName)) {
            Write-Host "  Pulling $model (first time only, ~2 GB)..." -ForegroundColor White
            Start-Process -FilePath "ollama" -ArgumentList "pull $model" -NoNewWindow -Wait -ErrorAction SilentlyContinue
        }
    }
}

# ── 2. Bridge ─────────────────────────────────────────────────────────────────
Write-Host "[2/4] Swarm Bridge (localhost:7777)..." -ForegroundColor Yellow

$bridgeRunning = $false
try {
    Invoke-RestMethod "http://localhost:7777/status" -TimeoutSec 2 -ErrorAction Stop | Out-Null
    $bridgeRunning = $true
    Write-Host "  Already running" -ForegroundColor Green
} catch {
    Write-Host "  Starting bridge..." -ForegroundColor White
    Start-Process -FilePath "node" -ArgumentList ".swarm/bridge.mjs" -WorkingDirectory $ProjectRoot -WindowStyle Minimized
    Start-Sleep -Seconds 2
    try {
        Invoke-RestMethod "http://localhost:7777/status" -TimeoutSec 3 -ErrorAction Stop | Out-Null
        Write-Host "  Started on port 7777" -ForegroundColor Green
    } catch {
        Write-Host "  Could not verify. Check: node .swarm/bridge.mjs" -ForegroundColor Yellow
    }
}

# ── 3. VS Code ────────────────────────────────────────────────────────────────
if (-not $DaemonOnly) {
    Write-Host "[3/4] VS Code..." -ForegroundColor Yellow
    $codePath = (Get-Command code -ErrorAction SilentlyContinue).Source
    if ($codePath) {
        Write-Host "  Opening project..." -ForegroundColor White
        Start-Process -FilePath "code" -ArgumentList $ProjectRoot
        Write-Host "  Opened!" -ForegroundColor Green
    } else {
        Write-Host "  VS Code not on PATH. Open project manually." -ForegroundColor Yellow
    }
} else {
    Write-Host "[3/4] VS Code skipped (--DaemonOnly)" -ForegroundColor DarkGray
}

# ── 4. Orchestrator ──────────────────────────────────────────────────────────
Write-Host "[4/4] Swarm Orchestrator..." -ForegroundColor Yellow

if ($DaemonOnly) {
    Write-Host "  Starting daemon mode (24/7)..." -ForegroundColor White
    Start-Process -FilePath "node" -ArgumentList ".swarm/orchestrator.mjs --daemon" -WorkingDirectory $ProjectRoot -WindowStyle Minimized
    Write-Host "  Daemon started in background" -ForegroundColor Green
} else {
    Write-Host "  Ready. Start daemon with:" -ForegroundColor White
    Write-Host "    node .swarm/orchestrator.mjs --daemon" -ForegroundColor Cyan
}

# ── Summary ───────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "  ════════════════════════════════════════" -ForegroundColor Green
Write-Host "  NUR Finance AI Swarm — READY" -ForegroundColor Green
Write-Host "  ════════════════════════════════════════" -ForegroundColor Green
Write-Host ""
Write-Host "  Ollama:        http://localhost:11434" -ForegroundColor White
Write-Host "  Bridge:        http://localhost:7777" -ForegroundColor White
Write-Host "  Bridge Status: http://localhost:7777/status" -ForegroundColor White
Write-Host ""
Write-Host "  Quick commands:" -ForegroundColor Yellow
Write-Host "    aider --model ollama_chat/qwen2.5-coder:3b    # AI pair programming" -ForegroundColor DarkGray
Write-Host "    node .swarm/orchestrator.mjs --status          # check swarm" -ForegroundColor DarkGray
Write-Host "    node .swarm/orchestrator.mjs --daemon          # start 24/7 loop" -ForegroundColor DarkGray
Write-Host "    node .swarm/orchestrator.mjs --task 'fix X'    # single task" -ForegroundColor DarkGray
Write-Host ""
