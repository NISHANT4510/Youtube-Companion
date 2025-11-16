@echo off
REM YouTube Companion Dashboard - Setup Script (Windows)
REM This script automates the initial setup of the project

echo.
echo 🚀 YouTube Companion Dashboard - Setup Script
echo =============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 16+ first.
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i

echo ✅ Node.js version: %NODE_VERSION%
echo ✅ npm version: %NPM_VERSION%

echo.
echo 📝 Setting up environment files...

if not exist "backend\.env" (
    echo Creating backend\.env from .env.example
    copy "backend\.env.example" "backend\.env" >nul
    echo ⚠️  Please update backend\.env with your credentials
) else (
    echo ✅ backend\.env already exists
)

if not exist "frontend\.env" (
    echo Creating frontend\.env
    (
        echo REACT_APP_API_URL=http://localhost:5000/api
    ) > frontend\.env
    echo ✅ frontend\.env created
) else (
    echo ✅ frontend\.env already exists
)

echo.
echo 📦 Installing dependencies...

echo.
echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo ❌ Backend installation failed
    pause
    exit /b 1
)
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo ❌ Frontend installation failed
    pause
    exit /b 1
)
cd ..

echo.
echo ✅ All dependencies installed successfully!

echo.
echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Update your environment variables:
echo    - backend\.env ^(MongoDB URI, YouTube API keys^)
echo    - frontend\.env ^(API URL if different from localhost^)
echo.
echo 2. Start the development servers:
echo    Terminal 1: cd backend ^&^& npm run dev
echo    Terminal 2: cd frontend ^&^& npm run dev
echo.
echo 3. Open your browser to http://localhost:3000
echo.
echo For more information, see README.md
echo.
pause
