# Monitor pentru URL localtunnel
Write-Host "Cautare URL localtunnel..." -ForegroundColor Cyan
Start-Sleep -Seconds 3

# Cauta fisierul de log al localtunnel (daca exista)
$foundUrl = $false

# Incearca sa citeasca din clipboard (daca user-ul a copiat)
Write-Host "`nURL-ul ar trebui sa apara in fereastra PowerShell a localtunnel." -ForegroundColor Yellow
Write-Host "Arata ceva gen: 'your url is: https://XXXX-XXXX.loca.lt'" -ForegroundColor Gray
Write-Host "`nDupa ce vezi URL-ul, copiaza-l si:" -ForegroundColor White
Write-Host "1. Actualizeaza-l in Helius Dashboard (https://dev.helius.xyz/dashboard)" -ForegroundColor Gray
Write-Host "2. Adauga '/webhook' la final" -ForegroundColor Gray
Write-Host "   Exemplu: https://XXXX-XXXX.loca.lt/webhook" -ForegroundColor Gray
Write-Host "`n3. Testeaza-l cu aceasta comanda (inlocuieste URL-ul):" -ForegroundColor White
Write-Host '   $body = @{ test = "manual" } | ConvertTo-Json; Invoke-RestMethod -Uri "https://URL-TOU.loca.lt/webhook" -Method Post -Body $body -ContentType "application/json" -Headers @{ "Authorization" = "secret_helius_webhook_2024" }' -ForegroundColor Cyan

Write-Host "`n4. Verifica daca au sosit evenimente:" -ForegroundColor White
Write-Host "   Get-ChildItem .\logs" -ForegroundColor Cyan
