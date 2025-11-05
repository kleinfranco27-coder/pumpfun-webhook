# Script simplu pentru pornirea serviciilor webhook
Write-Host "Pornire servicii webhook..." -ForegroundColor Green

# Opreste procesele vechi
Write-Host "Curatare procese vechi..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "*pumpfun-research*" } | Stop-Process -Force -ErrorAction SilentlyContinue

# Porneste serverul webhook in background
Write-Host "Pornire server webhook pe localhost:3000..." -ForegroundColor Cyan
$webhookServer = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npx ts-node webhook-server.ts" -WindowStyle Normal -PassThru

# Asteapta 3 secunde
Start-Sleep -Seconds 3

# Porneste localtunnel
Write-Host "Pornire localtunnel..." -ForegroundColor Cyan
$tunnel = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; lt --port 3000" -WindowStyle Normal -PassThru

Write-Host ""
Write-Host "SERVICII PORNITE!" -ForegroundColor Green
Write-Host ""
Write-Host "Verifica ferestrele PowerShell deschise pentru:" -ForegroundColor White
Write-Host "   1. Server webhook (localhost:3000)" -ForegroundColor Gray
Write-Host "   2. Localtunnel URL (https://...loca.lt)" -ForegroundColor Gray
Write-Host ""
Write-Host "IMPORTANT: Copiaza URL-ul din fereastra localtunnel si actualizeaza-l in Helius Dashboard!" -ForegroundColor Yellow
Write-Host ""
Write-Host "Pentru monitorizare logs:" -ForegroundColor White
Write-Host '   Get-ChildItem .\logs' -ForegroundColor Gray
Write-Host ""
