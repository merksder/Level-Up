@echo off
rem Serve the game locally from site\ (textures and music need http://, not file://).
cd /d "%~dp0\..\site"
start http://localhost:8000
python -m http.server 8000
