@echo off
set "ELECTRON_RUN_AS_NODE="
set "ELECTRON_START_URL=http://localhost:3000/terminal/pro"
cd /d "%~dp0"
start "" "node_modules\electron\dist\electron.exe" .
