@echo off
REM Runs one test and builds its HTML Dashboard.
REM Usage:    scripts\run_test.bat TEST [USERS] [SECONDS]
REM TEST is:  baseline, load, peak, stress or endurance
REM Example:  scripts\run_test.bat stress
REM Example:  scripts\run_test.bat stress 100 120     (smaller run: 100 users, 120 seconds)
setlocal
cd /d "%~dp0\.."

REM 1. Read the options
set "TEST=%~1"
if "%TEST%"=="" set "TEST=baseline"
set "OPTIONS=-Jtest=%TEST%"
if not "%~2"=="" set "OPTIONS=%OPTIONS% -Jusers=%~2"
if not "%~3"=="" set "OPTIONS=%OPTIONS% -Jduration=%~3"

REM 2. Find JMeter: use JMETER_HOME if it is set, otherwise expect jmeter on PATH
set "JMETER=jmeter"
if defined JMETER_HOME set "JMETER=%JMETER_HOME%\bin\jmeter.bat"

REM 3. Delete the old results of this test (JMeter needs an empty dashboard folder)
set "OUT=reports\%TEST%"
if not exist "%OUT%" mkdir "%OUT%"
if exist "%OUT%\dashboard" rmdir /s /q "%OUT%\dashboard"
if exist "%OUT%\%TEST%.jtl" del "%OUT%\%TEST%.jtl"

REM 4. Run: -n no GUI, -t test plan, -q settings, -l results file, -e -o dashboard
call "%JMETER%" -n -t jmeter\SauceDemo_Performance_Test.jmx -q jmeter\report.properties %OPTIONS% -l "%OUT%\%TEST%.jtl" -e -o "%OUT%\dashboard"

if not exist "%OUT%\dashboard\index.html" (
  echo Run failed: no dashboard was created. Check the messages above.
  exit /b 1
)
echo Done. Open %OUT%\dashboard\index.html
