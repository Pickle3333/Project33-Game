@echo off
title The Hallway
cd /d "%~dp0"

echo.
echo  ==============================
echo   THE HALLWAY
echo  ==============================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo  Node.js is not installed.
    echo.
    echo  1. Go to https://nodejs.org
    echo  2. Download the LTS version and install it
    echo  3. Double-click this file again
    echo.
    pause
    exit /b 1
)

if not exist "node_modules\three" (
    echo  First time setup - downloading files...
    echo  This only happens once. Please wait.
    echo.
    call npm install
    if errorlevel 1 (
        echo.
        echo  Setup failed. Check your internet connection and try again.
        pause
        exit /b 1
    )
    echo.
    echo  Setup complete.
    echo.
)

echo  Starting the game...
echo.
echo  Your browser will open automatically.
echo  Click "click to enter" on the black screen.
echo  Press W to walk forward - you can only see a few feet.
echo.
echo  Controls: W A S D to move, mouse or arrow keys to look
echo.
echo  KEEP THIS WINDOW OPEN while you play.
echo  Close this window when you are done.
echo.

start "" "http://localhost:3000"
call npm start