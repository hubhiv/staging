@echo off
REM Emergency Rollback Script - BRANCH-001 (Windows Version)
REM This script provides automated rollback to stable main branch state
REM Usage: scripts\emergency-rollback.bat [option]
REM Options: quick, hard, complete

setlocal enabledelayedexpansion

REM Configuration
set STABLE_COMMIT=8b0c3a2
set MAIN_BRANCH=main
set REMOTE_NAME=origin
set DEV_SERVER_PORT=5173

REM Get rollback type from command line argument
set ROLLBACK_TYPE=%1
if "%ROLLBACK_TYPE%"=="" set ROLLBACK_TYPE=quick

echo ========================================
echo   Emergency Rollback Script - BRANCH-001
echo ========================================
echo.

REM Check if we're in a git repository
git rev-parse --git-dir >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Not in a git repository!
    exit /b 1
)

REM Check if stable commit exists
git cat-file -e %STABLE_COMMIT% >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Stable commit %STABLE_COMMIT% not found!
    exit /b 1
)

REM Kill development server if running
echo [INFO] Checking for running development server...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im npm.cmd >nul 2>&1

REM Execute rollback based on type
if "%ROLLBACK_TYPE%"=="quick" goto quick_rollback
if "%ROLLBACK_TYPE%"=="hard" goto hard_rollback
if "%ROLLBACK_TYPE%"=="complete" goto complete_rollback

echo [ERROR] Invalid option: %ROLLBACK_TYPE%
echo Usage: %0 [quick^|hard^|complete]
echo   quick    - Switch to main branch (safe)
echo   hard     - Reset to stable commit (loses changes)
echo   complete - Reset everything including remote (DANGEROUS)
exit /b 1

:quick_rollback
echo [INFO] Performing quick rollback to main branch...

REM Check for uncommitted changes and stash them
git diff --quiet
if errorlevel 1 (
    echo [WARNING] Stashing uncommitted changes...
    git stash push -m "Emergency rollback stash - %date% %time%"
)

git diff --cached --quiet
if errorlevel 1 (
    echo [WARNING] Stashing staged changes...
    git stash push -m "Emergency rollback stash - %date% %time%"
)

REM Switch to main branch
echo [INFO] Switching to main branch...
git checkout %MAIN_BRANCH%
if errorlevel 1 (
    echo [ERROR] Failed to switch to main branch!
    exit /b 1
)

REM Pull latest changes
echo [INFO] Pulling latest changes from remote...
git pull %REMOTE_NAME% %MAIN_BRANCH%
if errorlevel 1 (
    echo [WARNING] Could not pull from remote
)

echo [SUCCESS] Quick rollback completed!
goto verify_rollback

:hard_rollback
echo [WARNING] Performing hard rollback - this will lose uncommitted changes!
set /p CONFIRM="Are you sure? (y/N): "
if /i not "%CONFIRM%"=="y" (
    echo [INFO] Rollback cancelled.
    exit /b 0
)

REM Switch to main branch
echo [INFO] Switching to main branch...
git checkout %MAIN_BRANCH%
if errorlevel 1 (
    echo [ERROR] Failed to switch to main branch!
    exit /b 1
)

REM Hard reset to stable commit
echo [WARNING] Resetting to stable commit %STABLE_COMMIT%...
git reset --hard %STABLE_COMMIT%
if errorlevel 1 (
    echo [ERROR] Failed to reset to stable commit!
    exit /b 1
)

REM Clean untracked files
echo [INFO] Cleaning untracked files...
git clean -fd

echo [SUCCESS] Hard rollback completed!
goto verify_rollback

:complete_rollback
echo [ERROR] DANGER: Complete rollback will reset remote repository!
echo [WARNING] This should only be used in extreme emergencies!
set /p CONFIRM="Are you absolutely sure? Type 'RESET' to continue: "
if not "%CONFIRM%"=="RESET" (
    echo [INFO] Complete rollback cancelled.
    exit /b 0
)

REM Fetch from remote
echo [INFO] Fetching from remote...
git fetch %REMOTE_NAME%

REM Switch to main branch
echo [INFO] Switching to main branch...
git checkout %MAIN_BRANCH%

REM Reset to stable commit
echo [WARNING] Resetting to stable commit %STABLE_COMMIT%...
git reset --hard %STABLE_COMMIT%

REM Clean everything
echo [INFO] Cleaning all untracked files...
git clean -fdx

REM Force push to remote (DANGEROUS)
echo [ERROR] Force pushing to remote - this affects all developers!
git push --force-with-lease %REMOTE_NAME% %MAIN_BRANCH%

echo [SUCCESS] Complete rollback completed!
goto verify_rollback

:verify_rollback
echo [INFO] Verifying rollback success...

REM Check current branch
for /f "tokens=*" %%i in ('git branch --show-current') do set CURRENT_BRANCH=%%i
if not "%CURRENT_BRANCH%"=="%MAIN_BRANCH%" (
    echo [ERROR] Not on main branch! Currently on: %CURRENT_BRANCH%
    exit /b 1
)

REM Check current commit
for /f "tokens=*" %%i in ('git rev-parse --short HEAD') do set CURRENT_COMMIT=%%i
echo [INFO] Current commit: %CURRENT_COMMIT%

REM Check if npm dependencies are installed
if not exist "node_modules" (
    echo [WARNING] Node modules not found. Installing dependencies...
    npm install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies!
        exit /b 1
    )
)

REM Try to build the project
echo [INFO] Testing build process...
npm run build >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Build failed! Manual intervention required.
    exit /b 1
) else (
    echo [SUCCESS] Build successful!
)

echo [SUCCESS] Rollback verification completed!

echo.
echo [SUCCESS] Rollback completed successfully!
echo.
echo Next steps:
echo 1. Test the application: npm run dev
echo 2. Verify functionality in browser
echo 3. Investigate what went wrong
echo 4. Plan a safer approach for future changes
echo.

set /p START_SERVER="Start development server now? (y/N): "
if /i "%START_SERVER%"=="y" (
    echo [INFO] Starting development server...
    echo [INFO] Server will be available at: http://localhost:%DEV_SERVER_PORT%
    echo [INFO] Press Ctrl+C to stop the server
    npm run dev
)

exit /b 0
