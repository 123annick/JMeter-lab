@echo off
setlocal
cd /d "%~dp0\.."

if defined JMETER_HOME (
  set "JMETER=%JMETER_HOME%\bin\jmeter.bat"
) else (
  set "JMETER=jmeter"
)

if not exist "reports\baseline" mkdir "reports\baseline"
if exist "reports\baseline\dashboard" (
  echo Removing previous baseline dashboard...
  rmdir /s /q "reports\baseline\dashboard"
)

for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set RUN_ID=%%i
set "JTL=reports\baseline\baseline_%RUN_ID%.jtl"

echo Running one-user baseline homepage check...
call "%JMETER%" -n -t "jmeter\SauceDemo_Baseline.jmx" -l "%JTL%" -e -o "reports\baseline\dashboard"

if errorlevel 1 (
  echo JMeter run failed. Check Java, JMeter installation, and output paths.
  exit /b 1
)
echo.
echo Baseline complete.
echo JTL: %JTL%
echo Dashboard: reports\baseline\dashboard\index.html
endlocal
