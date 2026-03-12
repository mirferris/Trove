@echo off
echo ============================================
echo  Circl - Setup
echo ============================================
echo.

:: Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    echo Then run this script again.
    pause
    exit /b 1
)

echo Node.js found:
node --version

echo.
echo Installing root dependencies...
call npm install

echo.
echo Installing server dependencies...
cd server
call npm install

echo.
echo Installing client dependencies...
cd ..\client
call npm install

echo.
echo Setting up database...
cd ..\server
call npx prisma migrate dev --name init
call npx prisma db seed

echo.
echo ============================================
echo  Setup complete!
echo  Run start.bat to launch Circl.
echo ============================================
echo.
pause
