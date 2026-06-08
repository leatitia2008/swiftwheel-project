@echo off
echo ============================================
echo  SwiftWheels Enterprise - Database Setup
echo ============================================
echo.

cd backend-project

echo Testing database connection...
node test-db.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo Running database setup...
    node setup.js
)

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo  DATABASE SETUP COMPLETE!
    echo ============================================
    echo.
    echo Next steps:
    echo.
    echo 1. Open TWO terminal windows
    echo.
    echo 2. In Terminal 1, run:
    echo    cd backend-project
    echo    npm run dev
    echo.
    echo 3. In Terminal 2, run:
    echo    cd frontend-project
    echo    npm run dev
    echo.
    echo 4. Open browser: http://localhost:5173
    echo.
    echo Default login:
    echo Email: admin@swiftwheels.com
    echo Password: Admin@123
    echo.
) else (
    echo.
    echo ERROR: Database setup failed!
    echo Please check:
    echo - MySQL Server is running
    echo - MySQL credentials in backend-project/.env
    echo.
)

pause
