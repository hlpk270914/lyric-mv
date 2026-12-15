@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js 20.9+ required. https://nodejs.org/
  pause
  exit /b 1
)
node.exe "%~dp0studio.mjs"
if errorlevel 1 pause
