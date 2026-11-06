<#
  NUR Finance — one-shot 24/7 startup chain.
    1. Preflight (env, ports, build artifacts)
    2. npm run build (if .next missing or `-Rebuild`)
    3. Launch the watchdog (foreground) OR detached as Task Scheduler job

  Usage:
    pwsh scripts/startup.ps1                # preflight → build → watchdog
    pwsh scripts/startup.ps1 -Rebuild       # force fresh production build
    pwsh scripts/startup.ps1 -InstallTask   # install as Task Scheduler job and exit
    pwsh scripts/startup.ps1 -NoStream      # skip the YouTube streamer
#>
[CmdletBinding()]
param(
  [switch]$Rebuild,
  [switch]$InstallTask,
  [switch]$NoStream,
  [switch]$Live
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "`n══════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "  NUR Finance — 24/7 Startup" -ForegroundColor Cyan
Write-Host "══════════════════════════════════════════════`n" -ForegroundColor Cyan

# 1) Preflight
Write-Host "[1/3] Running preflight..." -ForegroundColor White
$preArgs = if ($Live) { @("-Live") } else { @() }
& pwsh -NoProfile -File "$Root\scripts\preflight.ps1" @preArgs
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nPreflight failed. Aborting." -ForegroundColor Red
  exit 1
}

# 2) Build if needed
Write-Host "`n[2/3] Build check..." -ForegroundColor White
if ($Rebuild -or -not (Test-Path "$Root\.next\BUILD_ID")) {
  Write-Host "Running npm run build..."
  & npm run build
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed. Aborting." -ForegroundColor Red
    exit 1
  }
} else {
  Write-Host "Build cache fresh — skipping."
}

# 3) Watchdog
Write-Host "`n[3/3] Watchdog..." -ForegroundColor White
$wdArgs = @()
if ($NoStream) { $wdArgs += "-NoStream" }

if ($InstallTask) {
  & pwsh -NoProfile -File "$Root\scripts\watchdog.ps1" -Install
  Write-Host "`nTask Scheduler job installed. The watchdog will auto-start at every logon." -ForegroundColor Green
  Write-Host "Start it right now with:  Start-ScheduledTask -TaskName NUR-Finance-Watchdog" -ForegroundColor Yellow
  exit 0
}

Write-Host "Launching watchdog in foreground. Ctrl+C to stop." -ForegroundColor Green
& pwsh -NoProfile -File "$Root\scripts\watchdog.ps1" @wdArgs
