@echo off
chcp 65001 >nul
title NUR FINANCE SOVEREIGN DESKTOP LAUNCHER
set "ELECTRON_RUN_AS_NODE="
set "ELECTRON_BASE_ORIGIN=http://localhost:3000"
set "ELECTRON_START_URL=http://localhost:3000/terminal"
cd /d "%~dp0"

REM Ensure local Next.js server is running on port 3000 before opening Electron
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3000/terminal' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if errorlevel 1 (
  echo [NUR Desktop] Local server offline — starting Next.js engine on http://localhost:3000...
  start "NUR Finance Server (localhost:3000)" /min cmd /c "cd /d \"%~dp0\" && npm run dev"
  powershell -NoProfile -Command "for ($i=0; $i -lt 45; $i++) { Start-Sleep -Seconds 1; try { $r = Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:3000/terminal' -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch {} }; exit 0"
)

echo [NUR Desktop] Launching Electron Sovereign Workstation v8.1 (Dual Bloomberg + Reuters/LSEG)...
start "" "node_modules\electron\dist\electron.exe" .
