@echo off
title AUI VR Immersive Lab v7.0
color 0B
echo.
echo  =============================================
echo   AUI VR Immersive Lab v7.0
echo   HTTP (port 3000) + HTTPS (port 3443)
echo  =============================================
echo.

:: Kill old processes on both ports
echo  Clearing ports...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000 " ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3443 " ^| findstr "LISTENING"') do (
    taskkill /F /PID %%a >nul 2>&1
)
timeout /t 1 /nobreak >nul

:: Check Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERROR] Node.js not found! Install from https://nodejs.org
    pause
    exit /b
)

:: Install deps
if not exist "node_modules" (
    echo  Installing dependencies...
    npm install
    echo.
)

echo  PC browser:  http://localhost:3000
echo  Quest 3S:    https://YOUR_IP:3443  (shown below)
echo.
echo  On Quest, accept the security warning (Advanced - Proceed)
echo  Then the VR button will appear!
echo.
node server.js
pause
