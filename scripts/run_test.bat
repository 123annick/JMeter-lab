@echo off
REM Runs ONE SauceDemo test in non-GUI mode and builds its HTML Dashboard.
REM Usage (double-click runs baseline, or from Command Prompt in the project folder):
REM   scripts\run_test.bat baseline
REM   scripts\run_test.bat load        (150 users)
REM   scripts\run_test.bat peak        (300 users)
REM   scripts\run_test.bat stress      (500 users)
REM   scripts\run_test.bat endurance   (100 users, 30 minutes)
REM Optional smaller run:  scripts\run_test.bat stress 100 120   (users, seconds)
setlocal
cd /d "%~dp0\.."

if defined JMETER_HOME (
  set "JMETER=%JMETER_HOME%\bin\jmeter.bat"
) else (
  set "JMETER=jmeter"
)

set "TEST=%~1"
if "%TEST%"=="" set "TEST=baseline"
set "FOLDER=%TEST%"
REM "load" is the folder name; inside the plan it is the 150-user "medium" thread group
set "PLAN_TEST=%TEST%"
if /i "%TEST%"=="load" set "PLAN_TEST=medium"

set "EXTRA="
if not "%~2"=="" set "EXTRA=-Jusers=%~2"
if not "%~3"=="" set "EXTRA=%EXTRA% -Jduration=%~3"

if not exist "reports\%FOLDER%" mkdir "reports\%FOLDER%"
if exist "reports\%FOLDER%\dashboard" rmdir /s /q "reports\%FOLDER%\dashboard"
if exist "reports\%FOLDER%\%FOLDER%.jtl" del "reports\%FOLDER%\%FOLDER%.jtl"

echo Running %TEST% test ...
call "%JMETER%" -n -t "jmeter\SauceDemo_Performance_Test.jmx" -Jtest=%PLAN_TEST% %EXTRA% ^
  -Jjmeter.reportgenerator.apdex_satisfied_threshold=2000 ^
  -Jjmeter.reportgenerator.apdex_tolerated_threshold=4000 ^
  -l "reports\%FOLDER%\%FOLDER%.jtl" -e -o "reports\%FOLDER%\dashboard"

if errorlevel 1 (
  echo JMeter run failed. Check Java, JMeter installation and the console output.
  exit /b 1
)
echo.
echo Done. Dashboard: reports\%FOLDER%\dashboard\index.html
endlocal
