@echo off
setlocal
cd /d "%~dp0"
if not exist ".tools\node-v26.15.0-win-x64\node.exe" goto fallback
if not exist ".tools\npm\node_modules\npm\bin\npm-cli.js" goto fallback
set "PATH=%~dp0.tools\npm;%~dp0.tools\node-v26.15.0-win-x64;%PATH%"
node ".tools\npm\node_modules\npm\bin\npm-cli.js" %*
exit /b %errorlevel%
:fallback
call npm.cmd %*
exit /b %errorlevel%
