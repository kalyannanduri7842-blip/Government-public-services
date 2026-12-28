@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

if not exist "logs" mkdir "logs"
if not exist ".pids" mkdir ".pids"

if exist ".env" (
  for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
    set "line=%%A"
    if not "!line!"=="" if not "!line:~0,1!"=="#" set "%%A=%%B"
  )
)

set "MVN_CMD=mvn"
where mvn >nul 2>&1
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /s /b "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)

echo Launching CivicConnect Backend (port 8080)...
powershell -NoProfile -Command "$p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c','\"%MVN_CMD%\" spring-boot:run > \"%~dp0logs\backend.log\" 2>&1' -WorkingDirectory '%~dp0backend' -WindowStyle Hidden -PassThru; Set-Content '%~dp0.pids\backend.pid' $p.Id"

echo Launching CivicConnect Frontend (port 5173)...
powershell -NoProfile -Command "$p = Start-Process -FilePath 'node.exe' -ArgumentList './node_modules/vite/bin/vite.js' -WorkingDirectory '%~dp0frontend' -RedirectStandardOutput '%~dp0logs\frontend.log' -RedirectStandardError '%~dp0logs\frontend.err.log' -WindowStyle Hidden -PassThru; Set-Content '%~dp0.pids\frontend.pid' $p.Id"

echo Waiting for health checks...
powershell -NoProfile -Command "for ($i=0; $i -lt 30; $i++) { try { if ((Invoke-WebRequest -UseBasicParsing http://localhost:8080/api/v1/health -TimeoutSec 2).StatusCode -eq 200) { Write-Output '[OK] Backend 8080 UP'; break } } catch { Start-Sleep -Seconds 2 } }"
powershell -NoProfile -Command "for ($i=0; $i -lt 15; $i++) { try { if ((Invoke-WebRequest -UseBasicParsing http://localhost:5173 -TimeoutSec 2).StatusCode -eq 200) { Write-Output '[OK] Frontend 5173 UP'; break } } catch { Start-Sleep -Seconds 1 } }"

echo Frontend: http://localhost:5173
echo Backend : http://localhost:8080
echo Swagger : http://localhost:8080/swagger-ui/index.html
exit /b 0
