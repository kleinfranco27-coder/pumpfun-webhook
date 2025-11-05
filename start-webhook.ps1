# Script pentru pornirea serviciilor webhook
Write-Host "🚀 Pornire servicii webhook..." -ForegroundColor Green

# Oprește procesele vechi
Write-Host "🧹 Curățare procese vechi..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "*pumpfun-research*" } | Stop-Process -Force -ErrorAction SilentlyContinue

# Pornește serverul webhook în background
Write-Host "📡 Pornire server webhook pe localhost:3000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npx ts-node webhook-server.ts" -WindowStyle Normal

# Așteaptă 3 secunde
Start-Sleep -Seconds 3

# Pornește localtunnel
Write-Host "🌐 Pornire localtunnel..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; lt --port 3000" -WindowStyle Normal

Write-Host ""
Write-Host "✅ Servicii pornite!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Verifică ferestrele PowerShell deschise pentru:" -ForegroundColor White
Write-Host "   1. Server webhook (localhost:3000)" -ForegroundColor Gray
Write-Host "   2. Localtunnel URL (https://...loca.lt)" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  Copiază URL-ul din fereastra localtunnel și actualizează-l în Helius Dashboard!" -ForegroundColor Yellow
Write-Host ""
Write-Host "📊 Monitorizare logs:" -ForegroundColor White
Write-Host '   Get-ChildItem .\logs' -ForegroundColor Gray
Write-Host ""
