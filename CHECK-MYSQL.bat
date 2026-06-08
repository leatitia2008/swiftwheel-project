@echo off
echo ============================================
echo  MySQL Server Status Check
echo ============================================
echo.

echo Checking if MySQL is running...
echo.

net start | findstr /i "mysql" >nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] MySQL service is running
    echo.
    echo You can now run: node setup.js
) else (
    echo [ERROR] MySQL service is NOT running!
    echo.
    echo HOW TO FIX:
    echo.
    echo Option 1: Start MySQL Service
    echo    1. Press Win+R
    echo    2. Type: services.msc
    echo    3. Find MySQL80 (or MySQL)
    echo    4. Right-click and select "Start"
    echo.
    echo Option 2: Use XAMPP/WAMP
    echo    1. Open XAMPP Control Panel
    echo    2. Click "Start" next to MySQL
    echo.
    echo Option 3: Command Line (Run as Administrator)
    echo    net start MySQL80
    echo.
    echo After starting MySQL, run this script again!
)

echo.
pause
