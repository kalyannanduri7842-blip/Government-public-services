@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo   CivicConnect Government & Public Services - Setup
echo ========================================================

where java >nul 2>&1 || (echo [ERROR] Java 17+ missing on PATH. & exit /b 1)
where node >nul 2>&1 || (echo [ERROR] Node.js missing on PATH. & exit /b 1)
where npm >nul 2>&1 || (echo [ERROR] npm missing on PATH. & exit /b 1)
where mysql >nul 2>&1 && echo [OK] MySQL CLI available. || echo [WARN] MySQL CLI not found on PATH; configure .env or use Docker.

set "MVN_CMD=mvn"
where mvn >nul 2>&1
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /s /b "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)

if not exist ".env" copy ".env.example" ".env" >nul
if not exist "logs" mkdir "logs"
if not exist ".pids" mkdir ".pids"

echo [1/3] Running Backend Maven Tests & Packaging...
cd /d "%~dp0backend"
call "%MVN_CMD%" test package
if errorlevel 1 (echo [ERROR] Backend build failed. & exit /b 1)

echo [2/3] Installing Frontend Dependencies...
cd /d "%~dp0frontend"
call npm install --no-fund --no-audit
if errorlevel 1 (echo [ERROR] Frontend install failed. & exit /b 1)

echo [3/3] Running Frontend Tests & Build...
call npm test && call npm run build
if errorlevel 1 (echo [ERROR] Frontend build/test failed. & exit /b 1)

echo [DONE] Setup complete. Run start.bat to start CivicConnect.
exit /b 0
