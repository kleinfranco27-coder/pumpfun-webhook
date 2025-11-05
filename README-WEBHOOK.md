# 🚀 Helius Webhook System - Pump.fun Monitor

Sistem complet pentru primirea și procesarea evenimentelor Helius în timp real.

## 📋 Componente

- **webhook-server.ts** - Server Express care primește evenimente de la Helius
- **start-webhook-simple.ps1** - Script pentru pornirea automată a serviciilor
- **monitor-live.ps1** - Monitor live pentru vizualizarea evenimentelor în timp real
- **logs/** - Folder unde sunt salvate toate evenimentele (format JSON)

## 🚀 Pornire Rapidă

### 1. Pornește serviciile

```powershell
.\start-webhook-simple.ps1
```

Acest script va:
- Porni serverul webhook pe `localhost:3000`
- Porni localtunnel pentru tunel public
- Deschide 2 ferestre PowerShell (server + tunel)

### 2. Copiază URL-ul public

Din fereastra localtunnel, copiază URL-ul (ex: `https://XXXX.loca.lt`)

### 3. Actualizează Helius Dashboard

1. Mergi la: https://dev.helius.xyz/dashboard
2. Secțiunea "Webhooks" → editează webhook-ul tău
3. Pune URL-ul: `https://XXXX.loca.lt/webhook`
4. Adresa Pump.fun: `6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P`
5. Transaction Types: TOATE
6. Authorization Header: `secret_helius_webhook_2024`
7. Save

### 4. Monitorizează evenimente

```powershell
# Monitor live (actualizare automată la 5 secunde)
.\monitor-live.ps1

# SAU verificare manuală
Get-ChildItem .\logs

# Citește ultimul eveniment
Get-Content (Get-ChildItem .\logs | Sort-Object LastWriteTime -Descending | Select-Object -First 1).FullName | ConvertFrom-Json | ConvertTo-Json -Depth 10
```

## 🔧 Comenzi Utile

### Verificare status servicii

```powershell
# Verifică server local
Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get

# Testează webhook public (înlocuiește URL-ul)
$body = @{ test = "manual" } | ConvertTo-Json
Invoke-RestMethod -Uri "https://XXXX.loca.lt/webhook" -Method Post -Body $body -ContentType "application/json" -Headers @{ "Authorization" = "secret_helius_webhook_2024" }
```

### Analiză evenimente

```powershell
# Numără evenimente
(Get-ChildItem .\logs).Count

# Evenimente din ultimele 5 minute
(Get-ChildItem .\logs | Where-Object { $_.LastWriteTime -gt (Get-Date).AddMinutes(-5) }).Count

# Găsește evenimente cu anumite caracterstici
Get-ChildItem .\logs | ForEach-Object {
    $content = Get-Content $_.FullName | ConvertFrom-Json
    if ($content.signature) {
        Write-Host "$($_.Name): $($content.signature)"
    }
}
```

## ⚠️ Probleme Comune

### 1. Localtunnel se oprește sau dă eroare 429/503

**Soluție:** Repornește serviciile
```powershell
.\start-webhook-simple.ps1
```
Apoi actualizează URL-ul în Helius Dashboard.

### 2. Nu primesc evenimente de la Helius

**Verificări:**
- Webhook-ul e "Active" în dashboard?
- URL-ul e corect (include `/webhook` la final)?
- Authorization header e setat la `secret_helius_webhook_2024`?
- Adresa Pump.fun e corectă: `6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P`?

**Test manual:**
Trimite un POST test la webhook și verifică dacă apare în `.\logs`

### 3. Serverul nu salvează fișiere

Verifică fereastra PowerShell cu serverul pentru erori.

## 📊 Structură Fișier Eveniment

```json
{
  "signature": "...",
  "type": "SWAP",
  "timestamp": "...",
  "accountData": [...],
  "...": "..."
}
```

## 🔐 Securitate

- Authorization header: `secret_helius_webhook_2024`
- Pentru production, schimbă secretul în variabila `WEBHOOK_SECRET`

## 📝 Note

- Localtunnel schimbă URL-ul la fiecare repornire
- Pentru production, folosește ngrok (paid) sau deploy pe cloud
- Evenimentele sunt salvate permanent în `logs/`
- Backup periodic folderul `logs/` pentru siguranță

## 🆘 Suport

Pentru probleme:
1. Verifică ferestrele PowerShell pentru erori
2. Testează manual webhook-ul
3. Verifică configurația în Helius Dashboard

---

**Status:** ✅ FUNCTIONAL
**Ultima actualizare:** $(Get-Date -Format 'yyyy-MM-dd HH:mm')
