@echo off
setlocal
cd /d "%~dp0"
cscript //nologo "%~dp0Traceability.vbs" %*
echo.
pause
