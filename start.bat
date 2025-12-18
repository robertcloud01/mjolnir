@echo off
echo Starting Mjolnir Experience...
start "" "http://localhost:8000"
python -m http.server 8000
