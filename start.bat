@echo off
title Event Desk Launcher
echo ============================================
echo   Starting Event Desk (Backend + Frontend)
echo ============================================
echo.

cd /d "%~dp0"

if not exist "backend\.env" (
  echo [WARNING] backend\.env not found!
  echo Please copy backend\.env.example to backend\.env and configure your Turso keys.
  echo.
)

echo [1/2] Starting Backend API on http://localhost:4000 ...
start "Event Desk - Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo [2/2] Starting Frontend App on http://localhost:5173 ...
start "Event Desk - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Waiting for servers to start...
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Both servers are launching in separate windows.
echo Close those windows anytime to stop them.
pause
