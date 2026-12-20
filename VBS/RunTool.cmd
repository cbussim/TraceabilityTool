@echo off
setlocal
cd /d "%~dp0tool"
cscript //nologo "%~dp0tool\Traceability.vbs" %*
pause
