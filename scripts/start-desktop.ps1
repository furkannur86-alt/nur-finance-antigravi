$ErrorActionPreference = "Stop"
Set-Location -Path "c:\Users\Windows 11\Desktop\nur-finance-antigravi"

[Environment]::SetEnvironmentVariable("ELECTRON_RUN_AS_NODE", $null, "Process")
[Environment]::SetEnvironmentVariable("ELECTRON_START_URL", "http://localhost:3000/terminal/pro", "Process")

$electronExe = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\node_modules\electron\dist\electron.exe"
$logPath = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\electron.log"

Write-Host "🚀 Launching Electron with logging..." -ForegroundColor Cyan

$process = Start-Process -FilePath $electronExe -ArgumentList "." -WorkingDirectory "c:\Users\Windows 11\Desktop\nur-finance-antigravi" -RedirectStandardError $logPath -RedirectStandardOutput $logPath -PassThru

Start-Sleep -Seconds 3

if ($process.HasExited) {
    Write-Warning "Process exited with code: $($process.ExitCode)"
    if (Test-Path $logPath) {
        Write-Host "--- LOG OUTPUT ---" -ForegroundColor Yellow
        Get-Content $logPath
    }
} else {
    Write-Host "✅ Desktop Terminal is RUNNING! Process ID: $($process.Id)" -ForegroundColor Green
}
