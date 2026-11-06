<#
  NUR Finance — 24/7 Watchdog
  --------------------------------------------------------------
  Keeps `next start` (optionally the YouTube streamer and a Python
  broadcast refresher) alive. Auto-restarts on crash with exponential
  backoff, rotates logs, and writes a health heartbeat JSON every tick.

  Usage:
    pwsh scripts/watchdog.ps1                 # default: start+stream+logs
    pwsh scripts/watchdog.ps1 -NoStream       # app only
    pwsh scripts/watchdog.ps1 -DryRun         # print what would run
    pwsh scripts/watchdog.ps1 -Install        # register Task Scheduler job

  Logs:
    .ops/logs/next-start.log
    .ops/logs/youtube-streamer.log
    .ops/logs/watchdog.log
    .ops/health.json
#>

[CmdletBinding()]
param(
  [switch]$NoStream,
  [switch]$DryRun,
  [switch]$Install,
  [switch]$Uninstall,
  [int]$HeartbeatSec = 15
)

$ErrorActionPreference = "Stop"
$Root  = Split-Path -Parent $PSScriptRoot
$OpsDir = Join-Path $Root ".ops"
$LogDir = Join-Path $OpsDir "logs"
$HealthFile = Join-Path $OpsDir "health.json"
if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Force -Path $LogDir | Out-Null }

function Write-Log {
  param([string]$Msg, [string]$Level = "INFO")
  $line = "[{0}] [{1}] {2}" -f (Get-Date -Format o), $Level, $Msg
  Add-Content -Path (Join-Path $LogDir "watchdog.log") -Value $line -Encoding utf8
  Write-Host $line
}

function Rotate-Log {
  param([string]$Path, [int]$MaxMB = 25)
  if (-not (Test-Path $Path)) { return }
  $info = Get-Item $Path
  if ($info.Length -gt ($MaxMB * 1MB)) {
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    Move-Item -Path $Path -Destination ("$Path.$stamp.old") -Force
    Write-Log "Rotated $Path (was $([math]::Round($info.Length/1MB,1))MB)"
  }
}

function Install-ScheduledTask {
  $taskName = "NUR-Finance-Watchdog"
  $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$($PSCommandPath)`"" -WorkingDirectory $Root
  $trigger = New-ScheduledTaskTrigger -AtLogOn
  $settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
  try { Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction Stop } catch {}
  Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -RunLevel Highest | Out-Null
  Write-Host "Installed Task Scheduler job: $taskName (runs at logon)"
  exit 0
}

function Uninstall-ScheduledTask {
  try { Unregister-ScheduledTask -TaskName "NUR-Finance-Watchdog" -Confirm:$false } catch { Write-Host "No task to remove." }
  exit 0
}

if ($Install)   { Install-ScheduledTask }
if ($Uninstall) { Uninstall-ScheduledTask }

# ── Definition of what to supervise ─────────────────────────────────────────
$services = @(
  @{
    Name   = "next-start"
    Cmd    = "npm"
    Args   = @("run","start")
    Log    = Join-Path $LogDir "next-start.log"
    Probe  = { try { (Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:3000/" -TimeoutSec 5).StatusCode -lt 500 } catch { $false } }
    Needed = $true
  }
)

if (-not $NoStream) {
  $services += @{
    Name   = "youtube-streamer"
    Cmd    = "npx"
    Args   = @("tsx","scripts/youtube-streamer.ts")
    Log    = Join-Path $LogDir "youtube-streamer.log"
    Probe  = { $true }   # ffmpeg manages itself; absence of process = restart
    Needed = $false
  }
}

if ($DryRun) {
  Write-Host "DRY RUN — would supervise:"
  $services | ForEach-Object { Write-Host ("  - {0}: {1} {2}" -f $_.Name, $_.Cmd, ($_.Args -join " ")) }
  exit 0
}

Write-Log "Watchdog starting. Working dir: $Root"
Set-Location $Root

# ── Supervise loop ──────────────────────────────────────────────────────────
$state = @{}
foreach ($svc in $services) { $state[$svc.Name] = @{ Proc = $null; Backoff = 2; LastStart = $null; Restarts = 0 } }

while ($true) {
  foreach ($svc in $services) {
    $s = $state[$svc.Name]
    $alive = ($null -ne $s.Proc) -and (-not $s.Proc.HasExited)

    if (-not $alive) {
      # Backoff after rapid failures
      if ($s.LastStart -and ((Get-Date) - $s.LastStart).TotalSeconds -lt 30) {
        $s.Backoff = [math]::Min($s.Backoff * 2, 300)
      } else {
        $s.Backoff = 2
      }
      Rotate-Log $svc.Log
      Write-Log "$($svc.Name) not running. Starting in $($s.Backoff)s..."
      Start-Sleep -Seconds $s.Backoff
      try {
        $s.Proc = Start-Process -FilePath $svc.Cmd -ArgumentList $svc.Args -WorkingDirectory $Root -PassThru -RedirectStandardOutput $svc.Log -RedirectStandardError ("$($svc.Log).err") -WindowStyle Hidden
        $s.LastStart = Get-Date
        $s.Restarts++
        Write-Log "$($svc.Name) started pid=$($s.Proc.Id)"
      } catch {
        Write-Log "Failed to start $($svc.Name): $($_.Exception.Message)" "ERROR"
      }
    } else {
      # Liveness probe
      try {
        $ok = & $svc.Probe
        if (-not $ok -and $svc.Needed) {
          Write-Log "$($svc.Name) probe failed — killing for restart" "WARN"
          try { Stop-Process -Id $s.Proc.Id -Force -ErrorAction SilentlyContinue } catch {}
        }
      } catch {
        Write-Log "Probe exception for $($svc.Name): $($_.Exception.Message)" "WARN"
      }
    }
  }

  # Heartbeat
  $hb = @{
    ts        = (Get-Date -Format o)
    services  = @{}
  }
  foreach ($svc in $services) {
    $s = $state[$svc.Name]
    $hb.services[$svc.Name] = @{
      pid        = if ($s.Proc) { $s.Proc.Id } else { $null }
      alive      = $s.Proc -and (-not $s.Proc.HasExited)
      restarts   = $s.Restarts
      lastStart  = if ($s.LastStart) { $s.LastStart.ToString("o") } else { $null }
    }
  }
  $hb | ConvertTo-Json -Depth 5 | Out-File -FilePath $HealthFile -Encoding utf8 -Force

  Start-Sleep -Seconds $HeartbeatSec
}
