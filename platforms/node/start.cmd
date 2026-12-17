@echo off
setlocal
cd /d "%~dp0"
if exist "runtime\python\python.exe" (
  set "CC_ENABLE_PYTHON=1"
  set "CC_PYTHON=%~dp0runtime\python\python.exe"
)
if exist "runtime\node.exe" (
  "runtime\node.exe" "platforms\node\server.js"
) else (
  where node >nul 2>nul || (
    echo Node.js was not found. Run build-portable.ps1 on a computer with Node.js first.
    pause
    exit /b 1
  )
  node "platforms\node\server.js"
)
endlocal