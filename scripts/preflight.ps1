<#
  NUR Finance — One-shot preflight check.
  Verifies tools, env keys (presence), ports, and critical paths before
  the watchdog launches the stack. Prints an actionable summary.

  Usage:
    pwsh scripts/preflight.ps1              # quick check
    pwsh scripts/preflight.ps1 -Live        # also runs network probes
#>
[CmdletBinding()]
param(
  [switch]$Live
)

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

function Section($t) { Write-Host "`n== $t ==" -ForegroundColor Cyan }
function Ok($t)      { Write-Host "  ✓ $t" -ForegroundColor Green }
function Warn($t)    { Write-Host "  ⚠ $t" -ForegroundColor Yellow }
function Err($t)     { Write-Host "  ✗ $t" -ForegroundColor Red }

$fails = 0; $warns = 0

Section "Required tools"
foreach ($t in @("node","npm","npx","ffmpeg","python","pwsh")) {
  $c = Get-Command $t -ErrorAction SilentlyContinue
  if ($c) { Ok "$t -> $($c.Source)" } else {
    if ($t -in @("ffmpeg","python","pwsh")) { Warn "$t not on PATH (optional for some paths)"; $warns++ }
    else { Err "$t MISSING"; $fails++ }
  }
}

Section "Node & npm versions"
$nodeV = (& node -v) 2>$null
$npmV  = (& npm -v) 2>$null
if ($nodeV) { Ok "node $nodeV" } else { Err "node not working"; $fails++ }
if ($npmV)  { Ok "npm $npmV" }  else { Err "npm not working";  $fails++ }

Section "Ports"
foreach ($port in @(3000, 11434)) {
  $busy = (netstat -ano | Select-String ":$port\s+.*LISTENING") -ne $null
  if ($port -eq 3000) {
    if ($busy) { Warn "Port 3000 is in use — Next.js may fail to start"; $warns++ } else { Ok "Port 3000 free" }
  } else {
    if ($busy) { Ok "Port $port (Ollama) is listening" } else { Warn "Ollama not running on $port — local AI unavailable"; $warns++ }
  }
}

Section "Build artifacts"
if (Test-Path "$Root\.next") { Ok ".next/ present ($([math]::Round((Get-ChildItem "$Root\.next" -Recurse -ErrorAction SilentlyContinue | Measure-Object Length -Sum).Sum/1MB,0)) MB)" }
else { Warn ".next/ missing — run `npm run build` before `npm start`"; $warns++ }

if (Test-Path "$Root\node_modules") { Ok "node_modules/ present" }
else { Err "node_modules/ missing — run npm install"; $fails++ }

Section "Env file"
if (Test-Path "$Root\.env.local") { Ok ".env.local present" }
else { Err ".env.local MISSING — copy from .env.local.template"; $fails++ }

Section "Service keys (presence only)"
if ($Live) {
  Write-Host "  (running live probes — may take ~15s)"
  node scripts/env-validate.mjs --live
} else {
  node scripts/env-validate.mjs
}
$envExit = $LASTEXITCODE
if ($envExit -eq 0) { Ok "All critical keys present" }
elseif ($envExit -eq 2) { Warn "Critical keys present; some optional keys missing (non-blocking)"; $warns++ }
else { Err "One or more CRITICAL keys missing"; $fails++ }

Section "Daily cost projection"
node scripts/token-budget.mjs 2>&1 | Select-Object -First 40

Section "Verdict"
if ($fails -eq 0 -and $warns -eq 0) { Write-Host "`n✓ All green — safe to run watchdog." -ForegroundColor Green; exit 0 }
if ($fails -eq 0) { Write-Host "`n⚠ $warns warning(s), 0 fatal. Watchdog can start." -ForegroundColor Yellow; exit 0 }
Write-Host "`n✗ $fails fatal issue(s), $warns warning(s). Fix before 24/7 operation." -ForegroundColor Red
exit 1
