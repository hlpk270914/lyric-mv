@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0" || exit /b 1
set "PYTHONUTF8=1"
set "PYTHONDONTWRITEBYTECODE=1"
where node.exe >nul 2>nul || goto missing
where npm.cmd >nul 2>nul || goto missing
node.exe -e "const [m,n]=process.versions.node.split('.').map(Number);if(m<20||(m===20&&n<9))process.exit(1)" || goto missing
node.exe tools\doctor.mjs --packages >nul 2>nul
if not errorlevel 1 goto packages
echo Installing locked JavaScript dependencies and FFmpeg ...
call npm.cmd ci --include=optional --no-audit --no-fund || goto failed
node.exe tools\doctor.mjs --packages || goto failed
:packages
if exist ".venv\Scripts\python.exe" goto ready
where py.exe >nul 2>nul
if not errorlevel 1 py.exe -3.12 -m venv .venv
if exist ".venv\Scripts\python.exe" goto ready
where python.exe >nul 2>nul || goto missing
python.exe -m venv .venv || goto failed
:ready
.venv\Scripts\python.exe -B -c "import sys,struct;assert sys.version_info>=(3,12) and struct.calcsize('P')==8" || goto missing
.venv\Scripts\python.exe -B -c "from importlib.metadata import version;assert all(version(k)==v for k,v in (line.strip().split('==') for line in open('requirements.txt') if line.strip()))" >nul 2>nul
if not errorlevel 1 goto diagnostic
.venv\Scripts\python.exe -B -m pip install --only-binary=:all: --no-cache-dir --disable-pip-version-check -r requirements.txt || goto failed
:diagnostic
.venv\Scripts\python.exe -B -m pip check || goto failed
node.exe mv.mjs doctor || goto failed
echo Lyric MV 2 ready. Run node mv.mjs examples to materialize the bundled tutorials.
exit /b 0
:missing
echo Install Node.js 20.9+ with npm, Python 3.12 x64, and Chrome or Edge with WebGL2 on Windows.
:failed
echo Setup did not complete. Check the dependency report and connectivity for the first installation.
exit /b 1
