$ErrorActionPreference = "Stop"
Set-Location -Path "c:\Users\Windows 11\Desktop\nur-finance-antigravi"

[Environment]::SetEnvironmentVariable("ELECTRON_RUN_AS_NODE", $null, "Process")
[Environment]::SetEnvironmentVariable("ELECTRON_START_URL", "http://localhost:3000/terminal/pro", "Process")

$electronExe = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\node_modules\electron\dist\electron.exe"
$outLog = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\electron-out.log"
$errLog = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\electron-err.log"

if (Test-Path $outLog) { Remove-Item $outLog -Force }
if (Test-Path $errLog) { Remove-Item $errLog -Force }

Write-Host "🚀 Launching Electron with logging..." -ForegroundColor Cyan

$process = Start-Process -FilePath $electronExe -ArgumentList "." -WorkingDirectory "c:\Users\Windows 11\Desktop\nur-finance-antigravi" -RedirectStandardOutput $outLog -RedirectStandardError $errLog -PassThru

Start-Sleep -Seconds 3

if ($process.HasExited) {
    Write-Warning "Process exited with code: $($process.ExitCode)"
    if (Test-Path $errLog) {
        Write-Host "--- ERROR LOG ---" -ForegroundColor Red
        Get-Content $errLog
    }
    if (Test-Path $outLog) {
        Write-Host "--- STDOUT LOG ---" -ForegroundColor Yellow
        Get-Content $outLog
    }
} else {
    Write-Host "✅ Desktop Terminal is RUNNING! Process ID: $($process.Id)" -ForegroundColor Green
}
