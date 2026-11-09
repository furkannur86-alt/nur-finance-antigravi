# NUR Finance - Tool Arsenal Auto-Installer
# Runs FAZ A of NUR_FINANCE_MASTER.md: 8 free Claude Code plugins
# Usage: powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts\install-tool-arsenal.ps1

$ErrorActionPreference = 'Continue'

$plugins = @(
    @{ Name = 'firecrawl';                    Desc = 'Web scraping' }
    @{ Name = 'claude-code-setup';            Desc = 'Anthropic official: codebase analyzer' }
    @{ Name = 'equity-research';              Desc = 'Anthropic FSI: morning-note, earnings, thesis' }
    @{ Name = 'pyvar-portfolio-analytics';    Desc = 'Markowitz, BL, Sharpe, FF5, HMM' }
    @{ Name = 'claude-code-survival-kit';     Desc = 'build, dispatch, plan, verify commands' }
    @{ Name = 'omniout';                      Desc = 'LLM retries and fallback' }
    @{ Name = 'impact-analysis';              Desc = 'Blast-radius check before edits' }
    @{ Name = 'agent-evaluation';             Desc = 'Regression tests for AI agents' }
)

Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  NUR FINANCE - Tool Arsenal FAZ A installer" -ForegroundColor Cyan
Write-Host "  Installing 8 plugins from Anthropic directory" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

$ok = 0
$fail = 0
foreach ($p in $plugins) {
    $full = "$($p.Name)@anthropic-plugin-directory"
    Write-Host "-> $($p.Name)" -ForegroundColor Yellow -NoNewline
    Write-Host "  ($($p.Desc))"
    try {
        $out = claude plugin install $full 2>&1 | Out-String
        $tail = ($out -split "`n" | Where-Object { $_.Trim() } | Select-Object -Last 2) -join ' | '
        if ($out -match 'installed|enabled|success') {
            Write-Host "  [OK] $tail" -ForegroundColor Green
            $ok++
        } else {
            Write-Host "  [?]  $tail" -ForegroundColor Yellow
            $fail++
        }
    } catch {
        Write-Host "  [FAIL] $_" -ForegroundColor Red
        $fail++
    }
    Write-Host ""
}

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "  Done - $ok installed, $fail failed/unknown" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Verifying installed plugins:"
claude plugin list 2>&1 | Select-Object -Last 40

Write-Host ""
Write-Host "NEXT STEPS:"
Write-Host "  1. Restart Claude Code to pick up new plugins"
Write-Host "  2. Try: /morning-note AAPL  (from equity-research)"
Write-Host "  3. Try: /build  (from survival-kit)"
Write-Host "  4. Read NUR_FINANCE_MASTER.md for integration ideas"
