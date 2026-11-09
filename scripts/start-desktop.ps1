$ErrorActionPreference = "Stop"
Set-Location -Path "c:\Users\Windows 11\Desktop\nur-finance-antigravi"

# Clear ELECTRON_RUN_AS_NODE so Electron runs as GUI app
[Environment]::SetEnvironmentVariable("ELECTRON_RUN_AS_NODE", $null, "Process")
[Environment]::SetEnvironmentVariable("ELECTRON_START_URL", "http://localhost:3000/terminal/pro", "Process")

$electronExe = "c:\Users\Windows 11\Desktop\nur-finance-antigravi\node_modules\electron\dist\electron.exe"

if (-not (Test-Path $electronExe)) {
    Write-Error "Electron binary not found at $electronExe"
}

Write-Host "🚀 Launching NUR Finance Sovereign Desktop Terminal..." -ForegroundColor Cyan

$process = Start-Process -FilePath $electronExe -ArgumentList "." -WorkingDirectory "c:\Users\Windows 11\Desktop\nur-finance-antigravi" -PassThru

Start-Sleep -Seconds 2

if ($process.HasExited) {
    Write-Warning "Process exited with code: $($process.ExitCode)"
} else {
    Write-Host "✅ Desktop Terminal is RUNNING! Process ID: $($process.Id)" -ForegroundColor Green
}
