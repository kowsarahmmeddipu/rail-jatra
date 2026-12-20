@echo off
title Rail Jatra Local Server
echo Starting Rail Jatra at http://localhost:8080 ...
start "" http://localhost:8080
python -m http.server 8080
pause
