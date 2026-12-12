@echo off
cd /d "%~dp0"
echo Starting NOVA local web server...
echo Open Chrome and visit http://localhost:8000
echo Press Ctrl+C here to stop the server.
python -m http.server 8000
pause
