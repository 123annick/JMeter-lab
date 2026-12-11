@echo off
setlocal
cd /d "%~dp0\.."

if /i not "%AUTHORIZED_TARGET%"=="true" (
  echo BLOCKED: Set AUTHORIZED_TARGET=true only after obtaining permission to test this target.
  exit /b 2
)
if "%TARGET_HOST%"=="" (
  echo BLOCKED: Set TARGET_HOST to an authorized staging/local host.
  exit /b 2
)
if /i "%TARGET_HOST%"=="www.saucedemo.com" (
  echo BLOCKED: This script refuses higher-volume tests against public SauceDemo.
  exit /b 2
)

if defined JMETER_HOME (
  set "JMETER=%JMETER_HOME%\bin\jmeter.bat"
) else (
  set "JMETER=jmeter"
)

set PROFILE=%~1
if /i "%PROFILE%"=="load" (
  set USERS=10
  set RAMP=60
  set LOOPS=2
  set DURATION=0
) else if /i "%PROFILE%"=="stress" (
  set USERS=20
  set RAMP=60
  set LOOPS=3
  set DURATION=0
) else if /i "%PROFILE%"=="endurance" (
  set USERS=5
  set RAMP=60
  set LOOPS=999999
  set DURATION=1800
) else (
  echo Usage: run_authorized_profile.bat load^|stress^|endurance
  exit /b 2
)

if not exist "reports\%PROFILE%" mkdir "reports\%PROFILE%"
if exist "reports\%PROFILE%\dashboard" rmdir /s /q "reports\%PROFILE%\dashboard"
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd_HHmmss"') do set RUN_ID=%%i

echo Running %PROFILE% against authorized target %TARGET_HOST%
call "%JMETER%" -n -t "jmeter\SauceDemo_Authorized_Profile.jmx" ^
  -Jtarget.protocol="%TARGET_PROTOCOL%" -Jtarget.host="%TARGET_HOST%" ^
  -Jusers=%USERS% -Jramp=%RAMP% -Jloops=%LOOPS% -Jduration=%DURATION% ^
  -l "reports\%PROFILE%\%PROFILE%_%RUN_ID%.jtl" -e -o "reports\%PROFILE%\dashboard"

if errorlevel 1 (
  echo JMeter run failed. Review the console output and JTL.
  exit /b 1
)
echo Dashboard: reports\%PROFILE%\dashboard\index.html
endlocal
