@echo off
echo ========================================
echo    Pizzeria Backend Startup Script
echo ========================================
echo.

REM Check if Maven is installed
where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven is not installed or not in PATH
    echo Please install Maven from https://maven.apache.org/
    pause
    exit /b 1
)

REM Check if Java is installed
where java >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 17+ from https://adoptium.net/
    pause
    exit /b 1
)

echo Checking Java version...
java -version
echo.

echo Starting Pizzeria Backend...
echo Backend will be available at: http://localhost:8080
echo Press Ctrl+C to stop the server
echo.

mvn spring-boot:run

pause
