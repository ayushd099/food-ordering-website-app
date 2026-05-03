@echo off
echo ========================================
echo    Pizzeria Frontend Startup Script
echo ========================================
echo.

REM Check if Python is installed
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting frontend with Python...
    echo Frontend will be available at: http://localhost:5500
    echo Press Ctrl+C to stop the server
    echo.
    python -m http.server 5500
    exit /b 0
)

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Starting frontend with Node.js...
    echo Frontend will be available at: http://localhost:5500
    echo Press Ctrl+C to stop the server
    echo.
    npx http-server -p 5500
    exit /b 0
)

REM Neither Python nor Node.js found
echo ERROR: Neither Python nor Node.js is installed
echo.
echo Please install one of the following:
echo 1. Python: https://www.python.org/downloads/
echo 2. Node.js: https://nodejs.org/
echo.
echo OR use VS Code with Live Server extension
echo.
pause
exit /b 1
