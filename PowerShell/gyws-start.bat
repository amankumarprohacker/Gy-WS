@echo off
:: Gy WS - One-Click Launcher
:: Double-click this file to start the entire website

title Gy WS - Gyan Work Space

echo.
echo  ========================================
echo    Gy WS - Gyan Work Space
echo    Developer: Gyanendra Gaurav
echo  ========================================
echo.

:: Check if PowerShell is available
where powershell >nul 2>nul
if %errorlevel% == 0 (
    :: Launch PowerShell script
    powershell -ExecutionPolicy Bypass -File "%~dp0gyws-launcher.ps1"
) else (
    echo ERROR: PowerShell not found!
    echo Please install PowerShell to run Gy WS
    pause
    exit /b 1
)