@echo off
echo ========================================
echo Video Editor App - Rebuild Script
echo ========================================
echo.
echo This script will:
echo 1. Clean Android build
echo 2. Rebuild the app
echo 3. Install on connected device
echo.
echo Make sure your Android device is connected!
echo.
pause

echo.
echo [1/3] Cleaning Android build...
cd android
call gradlew clean
cd ..

echo.
echo [2/3] Starting Metro bundler...
start "Metro Bundler" cmd /k "npx react-native start"

echo.
echo Waiting 5 seconds for Metro to start...
timeout /t 5 /nobreak

echo.
echo [3/3] Building and installing app...
npx react-native run-android

echo.
echo ========================================
echo Build complete!
echo ========================================
echo.
echo If the app installed successfully:
echo 1. Grant all permissions when prompted
echo 2. Import a video
echo 3. Try exporting
echo.
pause
