<#
.SYNOPSIS
NUR Finance — Laptop -> quark19 RAM-Only Media Runner
Reads OPENROUTER_API_KEY in RAM from local .env.local (never stored on quark19 disk or remote cmdline),
executes Daily Shorts / Landscape / Square / Split3 + Weekly Mathematica Quant visuals on quark19,
and downloads rendered MP4/JSON/PNG outputs into C:\Users\Windows 11\Videos\nur-media\.
#>
param(
    [string]$Langs = "en,tr",
    [ValidateSet("shorts", "landscape", "square", "both", "split3")]
    [string]$Format = "shorts",
    [switch]$WithQuant,
    [switch]$SyncLocal
)

$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$EnvFile = Join-Path $RepoRoot ".env.local"
$OpenRouterKey = ""

if (Test-Path $EnvFile) {
    $line = Get-Content $EnvFile | Where-Object { $_ -match "^OPENROUTER_API_KEY=" } | Select-Object -First 1
    if ($line) {
        $OpenRouterKey = ($line -split "=", 2)[1].Trim().Trim('"').Trim("'")
    }
}

$today = (Get-Date).ToString("yyyy-MM-dd")

if ($WithQuant) {
    Write-Host "Running Mathematica 13.2 Quant Visuals + Video on quark19..." -ForegroundColor Cyan
    ssh quark19 "/home/nur/nur-media/.venv/bin/python /home/nur/nur-media/scripts/generate_quant_visuals.py --lang en --make-video"
}

foreach ($lang in ($Langs -split ",")) {
    $cleanLang = $lang.Trim().ToLower()
    if (-not $cleanLang) { continue }
    if ($cleanLang -notmatch "^[a-z]{2}$") {
        throw "Unsupported language code: $cleanLang"
    }
    Write-Host "Rendering NUR Media [$cleanLang / $Format] on quark19..." -ForegroundColor Green
    # Pass OPENROUTER_API_KEY over stdin so it never leaks in remote shell arguments or ps output
    $remoteExec = "IFS= read -r OPENROUTER_API_KEY && export OPENROUTER_API_KEY && /home/nur/nur-media/.venv/bin/python /home/nur/nur-media/scripts/daily_shorts.py --lang $cleanLang --format $Format"
    $OpenRouterKey | ssh quark19 $remoteExec
}

if ($SyncLocal) {
    $localDir = Join-Path $HOME "Videos\nur-media\$today"
    New-Item -ItemType Directory -Force -Path $localDir | Out-Null
    foreach ($lang in ($Langs -split ",")) {
        $cleanLang = $lang.Trim().ToLower()
        if ($cleanLang -notmatch "^[a-z]{2}$") { continue }

        scp "quark19:/home/nur/nur-media/video/$today/meta_${cleanLang}.json" "$localDir\meta_${cleanLang}.json" 2>$null

        if ($Format -in @("shorts", "both", "split3")) {
            scp "quark19:/home/nur/nur-media/video/$today/nur_short_${cleanLang}.mp4" "$localDir\nur_short_${cleanLang}.mp4" 2>$null
        }
        if ($Format -in @("landscape", "both", "split3")) {
            scp "quark19:/home/nur/nur-media/video/$today/nur_short_${cleanLang}_landscape.mp4" "$localDir\nur_short_${cleanLang}_landscape.mp4" 2>$null
        }
        if ($Format -in @("square", "split3")) {
            scp "quark19:/home/nur/nur-media/video/$today/nur_short_${cleanLang}_square.mp4" "$localDir\nur_short_${cleanLang}_square.mp4" 2>$null
        }
    }
    if ($WithQuant) {
        scp "quark19:/home/nur/nur-media/video/$today/monte_carlo_spx.png" "$localDir\monte_carlo_spx.png" 2>$null
        scp "quark19:/home/nur/nur-media/video/$today/correlation_heatmap.png" "$localDir\correlation_heatmap.png" 2>$null
        scp "quark19:/home/nur/nur-media/video/$today/nur_quant_mc_en.mp4" "$localDir\nur_quant_mc_en.mp4" 2>$null
    }
    Write-Host "Synced outputs to: $localDir" -ForegroundColor Yellow
}
