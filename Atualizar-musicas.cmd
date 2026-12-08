@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale o Node.js para atualizar as playlists no computador.
  pause
  exit /b 1
)
node playlists.cjs
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "index.html"
