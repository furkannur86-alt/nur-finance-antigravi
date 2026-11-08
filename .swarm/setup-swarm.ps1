# NUR Finance AI Swarm — One-Click Setup Script
# Run: powershell -ExecutionPolicy Bypass -File .swarm/setup-swarm.ps1
#
# Installs everything needed for 24/7 free AI coding:
#   1. Ollama (local LLM runtime)
#   2. Hermes 3 + Qwen 2.5 Coder models
#   3. Aider (git-aware AI coder)
#   4. OpenCode (terminal AI agent)
#   5. Hermes Agent (Nous Research orchestrator)
#   6. VS Code extensions (Kilo Code, Cline, Continue.dev)

$ErrorActionPreference = "Continue"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  NUR Finance AI Swarm Setup v1.0" -ForegroundColor Cyan
Write-Host "  24/7 Free AI Coding Infrastructure" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# ── Helper ────────────────────────────────────────────────────────────────────
function Check-Command($name) {
    $null -ne (Get-Command $name -ErrorAction SilentlyContinue)
}

function Step($num, $msg) {
    Write-Host ""
    Write-Host "[$num] $msg" -ForegroundColor Yellow
    Write-Host ("-" * 50)
}

# ── 1. Ollama ─────────────────────────────────────────────────────────────────
Step 1 "Ollama (Local LLM Runtime)"

if (Check-Command "ollama") {
    Write-Host "  Already installed: $(ollama --version 2>&1)" -ForegroundColor Green
} else {
    Write-Host "  Installing via winget..."
    winget install --id Ollama.Ollama -e --accept-package-agreements --accept-source-agreements --disable-interactivity 2>&1 | Out-Null
    # Reload PATH
    $env:PATH = [Environment]::GetEnvironmentVariable('PATH','Machine') + ';' + [Environment]::GetEnvironmentVariable('PATH','User')
    if (Check-Command "ollama") {
        Write-Host "  Installed!" -ForegroundColor Green
    } else {
        Write-Host "  Manual install: https://ollama.com/download" -ForegroundColor Red
    }
}

# ── 2. Pull Models ───────────────────────────────────────────────────────────
Step 2 "Pulling LLM Models"

$models = @("hermes3:8b", "qwen2.5-coder:7b")
foreach ($model in $models) {
    Write-Host "  Pulling $model (~4-5 GB each)..."
    try {
        ollama pull $model 2>&1
        Write-Host "  $model ready!" -ForegroundColor Green
    } catch {
        Write-Host "  Failed to pull $model. Run manually: ollama pull $model" -ForegroundColor Red
    }
}

# ── 3. Aider ──────────────────────────────────────────────────────────────────
Step 3 "Aider (Git-Aware AI Pair Programmer)"

if (Check-Command "aider") {
    Write-Host "  Already installed: $(aider --version 2>&1 | Select-Object -First 1)" -ForegroundColor Green
} else {
    Write-Host "  Installing via pipx..."
    python -m pip install --user pipx 2>&1 | Out-Null
    python -m pipx install aider-chat 2>&1 | Out-Null
    python -m pipx ensurepath 2>&1 | Out-Null
    $env:PATH = [Environment]::GetEnvironmentVariable('PATH','Machine') + ';' + [Environment]::GetEnvironmentVariable('PATH','User')
    if (Check-Command "aider") {
        Write-Host "  Installed!" -ForegroundColor Green
    } else {
        Write-Host "  Add to PATH: $env:USERPROFILE\.local\bin" -ForegroundColor Red
    }
}

# ── 4. OpenCode ───────────────────────────────────────────────────────────────
Step 4 "OpenCode (Terminal AI Agent)"

if (Check-Command "opencode") {
    Write-Host "  Already installed" -ForegroundColor Green
} else {
    Write-Host "  Installing via npm..."
    npm install -g @anthropics/opencode 2>&1 | Out-Null
    if (Check-Command "opencode") {
        Write-Host "  Installed!" -ForegroundColor Green
    } else {
        Write-Host "  Manual: npm install -g @anthropics/opencode" -ForegroundColor Red
    }
}

# ── 5. Hermes Agent ───────────────────────────────────────────────────────────
Step 5 "Hermes Agent (Nous Research Multi-Agent Orchestrator)"

if (Check-Command "hermes") {
    Write-Host "  Already installed" -ForegroundColor Green
} else {
    Write-Host "  Installing via PowerShell installer..."
    Write-Host "  Source: https://hermes-agent.nousresearch.com/docs/user-guide/windows-native" -ForegroundColor DarkGray
    try {
        Invoke-RestMethod https://raw.githubusercontent.com/NousResearch/hermes-agent/main/scripts/install.ps1 | Invoke-Expression
        $env:PATH = [Environment]::GetEnvironmentVariable('PATH','Machine') + ';' + [Environment]::GetEnvironmentVariable('PATH','User')
        if (Check-Command "hermes") {
            Write-Host "  Installed! Run 'hermes setup --portal' to configure." -ForegroundColor Green
        } else {
            Write-Host "  Installer ran but hermes not on PATH. Check docs." -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  Auto-install failed. Manual install:" -ForegroundColor Red
        Write-Host "  https://hermes-agent.nousresearch.com/docs/getting-started/installation/" -ForegroundColor Red
    }
}

# ── 6. VS Code Extensions ────────────────────────────────────────────────────
Step 6 "VS Code Extensions"

$extensions = @(
    @{ id = "kilocode.kilo-code"; name = "Kilo Code (multi-agent orchestrator)" },
    @{ id = "saoudrizwan.claude-dev"; name = "Cline (autonomous coding agent)" },
    @{ id = "continue.continue"; name = "Continue.dev (AI autocomplete + chat)" }
)

if (Check-Command "code") {
    foreach ($ext in $extensions) {
        Write-Host "  Installing $($ext.name)..."
        code --install-extension $ext.id --force 2>&1 | Out-Null
        Write-Host "  Done" -ForegroundColor Green
    }
} else {
    Write-Host "  VS Code CLI not found. Install manually from VS Code marketplace:" -ForegroundColor Yellow
    foreach ($ext in $extensions) {
        Write-Host "    - $($ext.name): $($ext.id)" -ForegroundColor DarkGray
    }
}

# ── 7. Configure VS Code for Ollama ──────────────────────────────────────────
Step 7 "VS Code Ollama Configuration"

$vsSettingsDir = "$env:APPDATA\Code\User"
if (Test-Path $vsSettingsDir) {
    $settingsFile = "$vsSettingsDir\settings.json"
    Write-Host "  To configure Kilo Code + Cline for Ollama:" -ForegroundColor Cyan
    Write-Host "    1. Open VS Code > Kilo Code sidebar" -ForegroundColor White
    Write-Host "    2. Provider: Ollama" -ForegroundColor White
    Write-Host "    3. Base URL: http://localhost:11434" -ForegroundColor White
    Write-Host "    4. Model: qwen2.5-coder:7b" -ForegroundColor White
    Write-Host "    5. Same for Cline sidebar" -ForegroundColor White
    Write-Host ""
    Write-Host "  For Continue.dev (~/.continue/config.yaml):" -ForegroundColor Cyan
    Write-Host "    models:" -ForegroundColor White
    Write-Host "      - provider: ollama" -ForegroundColor White
    Write-Host "        model: qwen2.5-coder:7b" -ForegroundColor White
    Write-Host "        title: Qwen Coder (Local)" -ForegroundColor White
} else {
    Write-Host "  VS Code settings dir not found" -ForegroundColor Yellow
}

# ── Summary ───────────────────────────────────────────────────────────────────
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Quick Start:" -ForegroundColor Yellow
Write-Host "    1. ollama serve                                  # start LLM backend"
Write-Host "    2. node .swarm/orchestrator.mjs --status         # check swarm"
Write-Host "    3. node .swarm/orchestrator.mjs --daemon         # start 24/7 loop"
Write-Host ""
Write-Host "  Manual coding:" -ForegroundColor Yellow
Write-Host "    aider --model ollama_chat/qwen2.5-coder:7b      # git-aware AI coder"
Write-Host "    hermes                                           # Hermes Agent shell"
Write-Host ""
Write-Host "  Architecture:" -ForegroundColor Yellow
Write-Host "    Orchestrator (.swarm/orchestrator.mjs)"
Write-Host "        |"
Write-Host "        +-- Hermes 3 (planning + decomposition)"
Write-Host "        +-- Aider + Qwen Coder (code generation)"
Write-Host "        +-- tsc --noEmit (type safety gate)"
Write-Host "        +-- git auto-commit (version control)"
Write-Host "        |"
Write-Host "    Ollama (localhost:11434) -- all models local, free, unlimited"
Write-Host ""
