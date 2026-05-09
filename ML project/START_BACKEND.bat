@echo off
echo ========================================
echo Starting Backend Server
echo ========================================
echo.
echo Installing dependencies...
pip install Flask flask-cors PyJWT
echo.
echo Starting Flask server on port 5000...
echo.
python backend.py
pause
