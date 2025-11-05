# Monitor Live pentru Webhook Helius
Write-Host "=== WEBHOOK MONITOR LIVE ===" -ForegroundColor Green
Write-Host "Pornit la: $(Get-Date)" -ForegroundColor Cyan
Write-Host "Apasa Ctrl+C pentru a opri`n" -ForegroundColor Gray

$lastCount = 0

while ($true) { 
    Clear-Host
    Write-Host "=== WEBHOOK MONITOR LIVE ===" -ForegroundColor Green
    Write-Host "Actualizat: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Cyan
    Write-Host ""
    
    if (Test-Path .\logs) {
        $files = Get-ChildItem .\logs
        $count = $files.Count
        
        # Detecteaza evenimente noi
        if ($count -gt $lastCount) {
            Write-Host ">>> EVENIMENT NOU PRIMIT! <<<" -ForegroundColor Yellow -BackgroundColor DarkGreen
            [console]::beep(1000, 200)
        }
        $lastCount = $count
        
        Write-Host "Total evenimente primite: $count" -ForegroundColor Yellow
        
        # Calculeaza rata
        $recentFiles = $files | Where-Object { $_.LastWriteTime -gt (Get-Date).AddMinutes(-5) }
        $rate = [math]::Round($recentFiles.Count / 5, 2)
        Write-Host "Rata (ultimele 5 min): $($recentFiles.Count) evenimente ($rate/min)" -ForegroundColor White
        
        Write-Host "`nUltimele 8 evenimente:" -ForegroundColor Cyan
        $files | Sort-Object LastWriteTime -Descending | 
            Select-Object -First 8 | 
            Format-Table @{Name='Timp';Expression={$_.LastWriteTime.ToString('HH:mm:ss')}}, 
                         @{Name='Nume';Expression={$_.Name}}, 
                         @{Name='KB';Expression={[math]::Round($_.Length/1KB,2)}} -AutoSize
        
        Write-Host "`nUltimul eveniment:" -ForegroundColor Magenta
        $latest = $files | Sort-Object LastWriteTime -Descending | Select-Object -First 1
        try {
            $content = Get-Content $latest.FullName | ConvertFrom-Json
            Write-Host "Timestamp: $($latest.LastWriteTime)" -ForegroundColor Gray
            if ($content.test) {
                Write-Host "Tip: TEST MANUAL" -ForegroundColor Yellow
            } else {
                Write-Host "Tip: EVENIMENT HELIUS" -ForegroundColor Green
                if ($content.signature) {
                    Write-Host "Signature: $($content.signature)" -ForegroundColor White
                }
                if ($content.type) {
                    Write-Host "Transaction Type: $($content.type)" -ForegroundColor White
                }
            }
        } catch {
            Write-Host "Eroare citire fisier: $($_.Exception.Message)" -ForegroundColor Red
        }
    } else {
        Write-Host "Asteptare evenimente de la Helius..." -ForegroundColor Gray
        Write-Host "Niciun eveniment primit inca." -ForegroundColor Yellow
    }
    
    Write-Host "`n[Actualizare automata in 5 secunde...]" -ForegroundColor DarkGray
    Start-Sleep -Seconds 5
}
