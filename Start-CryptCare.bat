@echo off
setlocal
cd /d "%~dp0"
set "runner=py -3.12"
where py >nul 2>&1
if errorlevel 1 set "runner=python3.12"
if exist ".cryptcare-demo\venv\Scripts\python.exe" (
  ".cryptcare-demo\venv\Scripts\python.exe" scripts\run_local_demo.py %*
) else (
  %runner% scripts\run_local_demo.py --setup %*
)
if errorlevel 1 pause
