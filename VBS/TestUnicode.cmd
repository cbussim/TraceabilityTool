@echo off
setlocal
cd /d "%~dp0"
cscript //nologo "%~dp0tool\Traceability.vbs" /selftest
if errorlevel 1 goto fail
cscript //nologo "%~dp0tests\unicode\PrepareUnicodeTest.vbs"
if errorlevel 1 goto fail
echo Check the generated workbook, logs and links.
pause
exit /b 0
:fail
echo TEST FAILED.
pause
exit /b 1
