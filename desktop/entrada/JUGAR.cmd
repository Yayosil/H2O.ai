@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul || (echo Necesitas Node.js. Consulta LEEME.txt. & pause & exit /b 1)
node.exe servidor.cjs
if errorlevel 1 pause
