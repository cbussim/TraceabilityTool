@echo off
setlocal
cd /d "%~dp0"
cscript //nologo "%~dp0tool\Traceability.vbs" /selftest
if errorlevel 1 goto fail
set "OUT=%~dp0SampleTraceability_v04_%RANDOM%_%RANDOM%.xlsx"
cscript //nologo "%~dp0tool\Traceability.vbs" "%~dp0testdata\source" "%~dp0testdata\design" "%OUT%"
if errorlevel 1 goto fail
echo Output: "%OUT%"
echo Check the Excel log and linked Word copies.
pause
exit /b 0
:fail
echo TEST FAILED. Check messages and logs.
pause
exit /b 1
