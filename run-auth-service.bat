@echo off
echo Starting Auth Service...
echo.

REM Check if .env file exists
if not exist ".env" (
    echo ERROR: .env file not found!
    echo Please create a .env file with your configuration.
    echo See EXECUTABLE_BUILD_README.md for details.
    pause
    exit /b 1
)

REM Check if executable exists
if not exist "dist\auth-service.exe" (
    echo ERROR: auth-service.exe not found!
    echo Please run 'npm run build:exe' first.
    pause
    exit /b 1
)

echo Starting the service...
echo Press Ctrl+C to stop the service
echo.

REM Run the executable
dist\auth-service.exe

pause
