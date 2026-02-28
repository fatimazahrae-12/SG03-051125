@echo off
echo ========================================
echo Restarting Backend Server...
echo ========================================

cd /d "c:\Users\HP\Desktop\test22\SG03-051125\backend"

:: Kill any existing Node processes
taskkill /f /im node.exe 2>nul

:: Wait a moment
timeout /t 2 /nobreak >nul

:: Start the server
echo Starting backend server...
node server.js

pause