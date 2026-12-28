@echo off
cd /d "%~dp0"

if exist ".pids\backend.pid" (
  set /p BPID=<".pids\backend.pid"
  taskkill /PID %BPID% /T /F >nul 2>&1
  del /q ".pids\backend.pid" >nul 2>&1
  echo Stopped CivicConnect Backend PID %BPID%.
)
if exist ".pids\frontend.pid" (
  set /p FPID=<".pids\frontend.pid"
  taskkill /PID %FPID% /T /F >nul 2>&1
  del /q ".pids\frontend.pid" >nul 2>&1
  echo Stopped CivicConnect Frontend PID %FPID%.
)
exit /b 0
