@echo off
title RxAI Backend Server
echo.
echo  Starting RxAI Backend...
echo.
cd /d "%~dp0rxai-backend"
node server.js
pause
