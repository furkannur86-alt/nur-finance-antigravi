@echo off
REM NUR Finance AI Swarm — Windows Startup Script
REM Place in shell:startup or Task Scheduler to auto-start on boot
REM This starts Ollama + Bridge silently in background

cd /d "C:\Users\Windows 11\Desktop\nur-finance-antigravi"
start /min "" ollama serve
timeout /t 5 /nobreak >nul
start /min "" node .swarm\bridge.mjs
echo NUR Finance Swarm services started.
