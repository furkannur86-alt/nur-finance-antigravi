$ErrorActionPreference = "Continue"
$projectDir = "c:\Users\Windows 11\Desktop\nur-finance-antigravi"
Set-Location $projectDir

$logDir = Join-Path $projectDir "logs"
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}
$logFile = Join-Path $logDir "overnight-autonomous-loop.log"

function Write-LoopLog([string]$msg) {
    $ts = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    $line = "[$ts] [SOVEREIGN-OVERNIGHT-LOOP] $msg"
    Write-Host $line
    Add-Content -Path $logFile -Value $line -Encoding UTF8
}

Write-LoopLog "=== NUR FINANCE v6.5 OVERNIGHT AUTONOMOUS LOOP DAEMON STARTED ==="

$cycle = 0
while ($true) {
    $cycle++
    Write-LoopLog "--- Starting Autonomous Verification & Telemetry Cycle #$cycle ---"

    # 1. Verify TypeScript Compilation
    npx -p typescript tsc --project tsconfig.json --noEmit 2>&1 | Out-Null
    Write-LoopLog "TypeScript Check (tsc --noEmit) ExitCode: $LASTEXITCODE"

    # 2. Run Full Vitest Unit Test Suite
    $testOut = npx vitest run 2>&1 | Out-String
    if ($testOut -match "Tests\s+(\d+\s+passed)") {
        Write-LoopLog "Vitest Suite Passed: $($Matches[1])"
    } else {
        Write-LoopLog "Vitest Suite Completed."
    }

    # 3. Verify Live Endpoints (Sovereign v6, Media Pipeline, TV Studio, Terminal Pro)
    foreach ($ep in @(
        "http://localhost:3000/api/quant/sovereign-v6?symbol=THYAO",
        "http://localhost:3000/api/media/pipeline?symbol=ASELS",
        "http://localhost:3000/tv",
        "http://localhost:3000/terminal/pro"
    )) {
        try {
            $resp = Invoke-WebRequest -Uri $ep -UseBasicParsing -TimeoutSec 15
            Write-LoopLog "HTTP Check [$ep] -> Status $($resp.StatusCode)"
        } catch {
            Write-LoopLog "HTTP Check [$ep] -> Warning: $($_.Exception.Message)"
        }
    }

    # 4. Verify NUR_FINANCE_MASTER.md Checkboxes (line-anchored task items)
    $masterContent = Get-Content -Path (Join-Path $projectDir "NUR_FINANCE_MASTER.md") -Raw
    $checkedCount = ([regex]::Matches($masterContent, "(?m)^\s*-\s*\[[xX]\]")).Count
    $uncheckedCount = ([regex]::Matches($masterContent, "(?m)^\s*-\s*\[\s\]")).Count
    Write-LoopLog "NUR_FINANCE_MASTER.md Audit: Checked=$checkedCount, Unchecked=$uncheckedCount"

    Write-LoopLog "--- Cycle #$cycle Complete. Sleeping 15 minutes before next cycle ---"
    Start-Sleep -Seconds 900
}

