#!/usr/bin/env pwsh
# Start all micro-frontend apps for ThreatView

$ErrorActionPreference = "Stop"

# Change to client directory
Set-Location "Z:\ProIT_Bridge\020_AgenticAI\APP_ThreatView\client"

Write-Host "Starting all micro-frontend apps..." -ForegroundColor Cyan

# Start each app in background
Start-Process -FilePath "npx" -ArgumentList "vite", "--port", "3000", "--host" -WorkingDirectory "apps/dashboard" -NoNewWindow
Write-Host "Dashboard started on port 3000" -ForegroundColor Green

Start-Process -FilePath "npx" -ArgumentList "vite", "--port", "3100", "--host" -WorkingDirectory "apps/threat-catalog" -NoNewWindow
Write-Host "Threat Catalog started on port 3100" -ForegroundColor Green

Start-Process -FilePath "npx" -ArgumentList "vite", "--port", "3200", "--host" -WorkingDirectory "apps/threat-feeds" -NoNewWindow
Write-Host "Threat Feeds started on port 3200" -ForegroundColor Green

Start-Process -FilePath "npx" -ArgumentList "vite", "--port", "3300", "--host" -WorkingDirectory "apps/vulnerability-tracker" -NoNewWindow
Write-Host "Vulnerability Tracker started on port 3300" -ForegroundColor Green

Start-Process -FilePath "npx" -ArgumentList "vite", "--port", "4000", "--host" -WorkingDirectory "apps/host" -NoNewWindow
Write-Host "Host started on port 4000" -ForegroundColor Green

Write-Host "All apps started!" -ForegroundColor Cyan