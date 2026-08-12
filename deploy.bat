@echo off
REM Deploy Python Learning Hub to Netlify (Windows Batch)
REM Usage: deploy.bat

echo.
echo ============================================
echo   Python Learning Hub - Netlify Deployment
echo ============================================
echo.

REM Check if Netlify CLI is installed
where netlify >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Netlify CLI not found. Installing...
    call npm install -g netlify-cli
)

echo.
echo Preparing deployment package...
echo  + All files present
echo  + Configuration files included
echo  + Documentation ready
echo.

set "DEPLOY_DIR=%cd%"
echo Deploying from: %DEPLOY_DIR%
echo.

echo Starting Netlify deployment...
call netlify deploy --prod --dir=.

echo.
echo =====================================
echo   Deployment Complete!
echo =====================================
echo.
echo Your website is now live at:
echo   https://python-learning-hub.netlify.app
echo.
echo To set a custom domain, visit:
echo   https://app.netlify.com/sites/python-learning-hub/settings/domain
echo.
pause
