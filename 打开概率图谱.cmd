@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\package.json" (
  echo Run npm.cmd ci in this folder first.
  pause
  exit /b 1
)
node "scripts\open-site.mjs"
if errorlevel 1 pause
