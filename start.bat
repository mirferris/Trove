@echo off
echo ============================================
echo  Starting Circl
echo ============================================
echo.
echo Server:  http://localhost:3001
echo Client:  http://localhost:5173
echo.
echo Demo accounts:
echo   alice@example.com / password123
echo   bob@example.com   / password123
echo   carol@example.com / password123
echo.
echo Starting both server and client...
echo (Close this window to stop)
echo.
start "Circl Server" cmd /k "cd /d "%~dp0server" && npm run dev"
timeout /t 2 /nobreak >nul
start "Circl Client" cmd /k "cd /d "%~dp0client" && npm run dev"
timeout /t 3 /nobreak >nul
start http://localhost:5173
