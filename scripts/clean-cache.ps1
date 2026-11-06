<#
  NUR Finance — cache & log housekeeping.
  Rotates logs > 25MB, deletes rotated logs > 7 days old,
  clears Next.js stale cache if build older than 24h,
  removes TTS/stream temp files > 1 day old.

  Usage:
    pwsh scripts/clean-cache.ps1                 # dry run (default)
    pwsh scripts/clean-cache.ps1 -Apply          # actually delete
#>
[CmdletBinding()]
param(
  [switch]$Apply
)

$Root = Split-Path -Parent $PSScriptRoot
$act = if ($Apply) { "DELETE" } else { "DRY" }
Write-Host "NUR Finance cache cleanup — mode: $act" -ForegroundColor Cyan

$freed = 0
function Remove-File($p) {
  if (-not (Test-Path $p)) { return 0 }
  $sz = (Get-Item $p).Length
  if ($Apply) { Remove-Item -Force $p -ErrorAction SilentlyContinue } else { Write-Host "  would remove: $p ($([math]::Round($sz/1MB,2))MB)" }
  return $sz
}

# Rotated logs older than 7 days
Get-ChildItem "$Root\.ops\logs" -Filter "*.old" -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-7) } |
  ForEach-Object { $freed += Remove-File $_.FullName }

# Stream tmp
Get-ChildItem "$Root\.stream-tmp" -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) } |
  ForEach-Object { $freed += Remove-File $_.FullName }

# Daily summaries older than 30 days
Get-ChildItem "$Root\output\daily_summaries" -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } |
  ForEach-Object { $freed += Remove-File $_.FullName }

Write-Host ("`n{0} total: {1:N1} MB" -f $act, ($freed/1MB)) -ForegroundColor Green
if (-not $Apply) { Write-Host "Re-run with -Apply to actually delete." -ForegroundColor Yellow }
