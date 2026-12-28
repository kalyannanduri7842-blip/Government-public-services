@echo off
cd /d "%~dp0"
echo CivicConnect Government Portal - Status
echo --------------------------------------
powershell -NoProfile -Command "try { Write-Output ('Backend (8080) : UP ' + (Invoke-WebRequest -UseBasicParsing http://localhost:8080/api/v1/health -TimeoutSec 2).StatusCode) } catch { Write-Output 'Backend (8080) : DOWN' }"
powershell -NoProfile -Command "try { Write-Output ('Frontend (5173): UP ' + (Invoke-WebRequest -UseBasicParsing http://localhost:5173 -TimeoutSec 2).StatusCode) } catch { Write-Output 'Frontend (5173): DOWN' }"
exit /b 0
