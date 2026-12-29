@echo off
chcp 65001 >nul
setlocal

title PyStruct Server
cd /d "%~dp0"

echo ==================================================
echo   PyStruct - Python Data Structure Web Platform
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed. Please install Node.js first.
    echo https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [INFO] Installing dependencies ^(first run only^)...
    call npm.cmd install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
    echo.
)

set "APP_URL=http://127.0.0.1:5173/datastructure_web/"
echo [INFO] Starting server at %APP_URL%
echo [INFO] Press Ctrl+C in this window to stop the server.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start %APP_URL%"
call npm.cmd run dev -- --host 127.0.0.1 --port 5173

echo.
echo [INFO] Server stopped.
pause
