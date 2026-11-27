@echo off
cd /d "%~dp0"
title Skill/Swap Figma Template
echo.
echo  Skill/Swap Figma Template
echo  =========================
echo.
echo  Starting local server...
echo  Browser will open at: http://localhost:8765/index.html
echo.
echo  Keep this window open while viewing.
echo  Press Ctrl+C to stop the server.
echo.

where python >nul 2>&1
if %errorlevel%==0 (
  start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8765/index.html"
  python -m http.server 8765
  goto :end
)

where py >nul 2>&1
if %errorlevel%==0 (
  start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8765/index.html"
  py -m http.server 8765
  goto :end
)

echo ERROR: Python not installed.
echo.
echo Option 1: Install Python from python.org
echo Option 2: Right-click index.html -^> Open with -^> Chrome/Edge
echo.
pause

:end
