# 🚀 Deploy Guide - Helius Webhook System

Ghid complet pentru deploy-area sistemului webhook pe **Railway**, **Heroku**, **DigitalOcean** sau **Ngrok Paid**.

---

## 🎯 Opțiunea 1: Railway (RECOMANDAT)

### De ce Railway?
- ✅ **Gratuit:** 500 ore/lună ($5 credit gratuit)
- ✅ **Deploy în 5 minute**
- ✅ **URL permanent:** `https://your-app.up.railway.app`
- ✅ **HTTPS automat** (Let's Encrypt)
- ✅ **Git integration:** Deploy automat la push
- ✅ **Zero configurare**

### Pași (15 minute)

#### 1️⃣ Pregătire Cod

**A. Creează `.gitignore`** (dacă nu există deja)
```gitignore
node_modules/
.env
logs/
*.log
.cache/
*.pyc
__pycache__/
.venv/
```

**B. Creează `Procfile`** (Railway va rula automat)
```bash
web: npm run start:webhook
```

**C. Actualizează `package.json`:**
```powershell
# Deschide webhook-server.ts și verifică că folosește process.env.PORT
```

Adaugă în `package.json`:
```json
{
  "scripts": {
    "start:webhook": "ts-node webhook-server.ts",
    "build": "tsc",
    "start": "node dist/webhook-server.js"
  }
}
```

**D. Verifică `webhook-server.ts` - Port dinamic:**
```typescript
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Webhook server running on port ${PORT}`);
});
```

#### 2️⃣ Push pe GitHub

```powershell
# Inițializează git (dacă nu e deja)
git init

# Adaugă toate fișierele
git add .

# Commit
git commit -m "Prepare for Railway deploy"

# Creează repo pe GitHub (sau folosește unul existent)
# Apoi:
git remote add origin https://github.com/YOUR_USERNAME/pumpfun-research.git
git branch -M main
git push -u origin main
```

#### 3️⃣ Deploy pe Railway

1. **Mergi la:** https://railway.app/
2. **Sign up** cu GitHub
3. Click **"New Project"**
4. Select **"Deploy from GitHub repo"**
5. Alege repo-ul tău: `pumpfun-research`
6. Railway va detecta automat Node.js și va rula `npm install`

#### 4️⃣ Configurare Environment Variables

În Railway dashboard:
1. Click pe proiectul tău
2. Tab **"Variables"**
3. Adaugă (opțional):
   ```
   NODE_ENV=production
   ```

#### 5️⃣ Obține URL-ul Permanent

1. Tab **"Settings"**
2. Secțiunea **"Domains"**
3. Click **"Generate Domain"**
4. Vei primi: `https://pumpfun-research-production.up.railway.app`

#### 6️⃣ Actualizează Helius Webhook

1. Mergi la: https://dev.helius.xyz/dashboard/webhooks
2. Editează webhook-ul:
   - **URL:** `https://pumpfun-research-production.up.railway.app/webhook`
   - **Account Address:** `6EF8rrecthR5Dkzon8Nwu78hRvfCKubJ14M5uBEwF6P`
   - **Auth Header:** (lasă gol sau adaugă secret - vezi Securitate mai jos)
3. Save

#### 7️⃣ Testează

```powershell
# Health check
Invoke-RestMethod -Uri "https://pumpfun-research-production.up.railway.app/health"

# Test manual webhook
$body = @{ test = "railway_deploy" } | ConvertTo-Json
Invoke-RestMethod -Uri "https://pumpfun-research-production.up.railway.app/webhook" -Method Post -Body $body -ContentType "application/json"
```

#### 8️⃣ Verifică Logs

În Railway dashboard:
1. Tab **"Deployments"**
2. Click pe deployment-ul activ
3. Vezi logs în timp real

---

## 🎯 Opțiunea 2: Heroku

### De ce Heroku?
- ✅ **Eco Dynos:** $5/lună (750 ore gratuite cu verificare card)
- ✅ **Foarte stabil**
- ✅ **CLI tools puternice**

### Pași (20 minute)

#### 1️⃣ Instalează Heroku CLI

```powershell
# Cu Chocolatey
choco install heroku-cli

# SAU descarcă de pe: https://devcenter.heroku.com/articles/heroku-cli
```

#### 2️⃣ Login Heroku

```powershell
heroku login
```

#### 3️⃣ Creează App

```powershell
# Navighează în proiect
cd C:\Users\klein\Desktop\pumpfun-research-main

# Creează app
heroku create pumpfun-webhook

# Output: https://pumpfun-webhook.herokuapp.com
```

#### 4️⃣ Creează `Procfile`

```bash
web: npm run start:webhook
```

#### 5️⃣ Push pe Heroku

```powershell
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

#### 6️⃣ Verifică

```powershell
# Health check
Invoke-RestMethod -Uri "https://pumpfun-webhook.herokuapp.com/health"

# Vezi logs
heroku logs --tail
```

#### 7️⃣ Actualizează Helius

URL Webhook: `https://pumpfun-webhook.herokuapp.com/webhook`

---

## 🎯 Opțiunea 3: Ngrok Paid

### De ce Ngrok Paid?
- ✅ **URL stabil permanent**
- ✅ **$8/lună**
- ✅ **Mai rapid** decât localtunnel
- ✅ **Traffic inspection**

### Pași (10 minute)

#### 1️⃣ Sign Up

1. Mergi la: https://ngrok.com/
2. Sign up pentru plan **Paid** ($8/lună)
3. Obține **authtoken**

#### 2️⃣ Instalează Ngrok

```powershell
# Cu Chocolatey
choco install ngrok

# SAU descarcă de pe: https://ngrok.com/download
```

#### 3️⃣ Configurează

```powershell
# Adaugă authtoken
ngrok config add-authtoken YOUR_AUTHTOKEN

# Setează domain custom (disponibil pe paid plan)
ngrok http --domain=your-domain.ngrok-free.app 3000
```

#### 4️⃣ Pornire Automată

Creează `start-ngrok.ps1`:
```powershell
# Pornește server local
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd $PSScriptRoot; npm run start:webhook"

# Așteaptă server să pornească
Start-Sleep -Seconds 5

# Pornește ngrok cu domain stabil
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "ngrok http --domain=your-domain.ngrok-free.app 3000"

Write-Host "✅ Server webhook + ngrok pornite!"
Write-Host "🔗 URL: https://your-domain.ngrok-free.app"
```

#### 5️⃣ Actualizează Helius

URL Webhook: `https://your-domain.ngrok-free.app/webhook`

---

## 🎯 Opțiunea 4: VPS (DigitalOcean/Hetzner)

### De ce VPS?
- ✅ **Control complet**
- ✅ **$6/lună** (DigitalOcean) sau **€4/lună** (Hetzner)
- ✅ **IP public permanent**

### Pași (45-60 minute)

#### 1️⃣ Creează Droplet/Server

**DigitalOcean:**
1. https://www.digitalocean.com/
2. Create → Droplets
3. Alege: **Ubuntu 22.04**, **Basic**, **$6/month**

**Hetzner:**
1. https://www.hetzner.com/cloud
2. Add Server
3. Alege: **Ubuntu 22.04**, **CX11** (€4/month)

#### 2️⃣ Conectare SSH

```powershell
ssh root@YOUR_SERVER_IP
```

#### 3️⃣ Instalare Dependencies

```bash
# Update sistem
apt update && apt upgrade -y

# Instalează Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs

# Instalează PM2 (process manager)
npm install -g pm2

# Instalează nginx
apt install -y nginx

# Instalează certbot (pentru SSL)
apt install -y certbot python3-certbot-nginx
```

#### 4️⃣ Deploy Aplicație

```bash
# Creează user non-root
adduser webhook
usermod -aG sudo webhook
su - webhook

# Clone repo
git clone https://github.com/YOUR_USERNAME/pumpfun-research.git
cd pumpfun-research

# Instalează dependencies
npm install

# Build (dacă folosești TypeScript compilation)
npm run build
```

#### 5️⃣ Configurare PM2

```bash
# Pornește aplicația cu PM2
pm2 start webhook-server.ts --name webhook --interpreter ts-node

# Setează PM2 să pornească automat la reboot
pm2 startup
pm2 save

# Verifică status
pm2 status
pm2 logs webhook
```

#### 6️⃣ Configurare Nginx

```bash
# Editează config nginx
sudo nano /etc/nginx/sites-available/webhook
```

Adaugă:
```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Activează site
sudo ln -s /etc/nginx/sites-available/webhook /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 7️⃣ Configurare SSL (Let's Encrypt)

```bash
# Obține certificat SSL
sudo certbot --nginx -d YOUR_DOMAIN.com

# Testează renewal automat
sudo certbot renew --dry-run
```

#### 8️⃣ Actualizează Helius

URL Webhook: `https://YOUR_DOMAIN.com/webhook`

#### 9️⃣ Firewall

```bash
# Permite HTTP/HTTPS
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

---

## 🔐 Securitate (pentru Production)

### 1. Secret Token în Query Param

**Actualizează `webhook-server.ts`:**
```typescript
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'your-secret-here';

app.post('/webhook', (req, res) => {
  // Verifică secret
  if (req.query.secret !== WEBHOOK_SECRET) {
    console.log('❌ Unauthorized request - invalid secret');
    return res.status(401).send('Unauthorized');
  }

  // ... rest of code
});
```

**Helius Webhook URL:**
```
https://your-app.railway.app/webhook?secret=your-secret-here
```

### 2. IP Whitelist (opțional)

```typescript
const ALLOWED_IPS = [
  '54.176.31.83',   // Helius IPs (example)
  '54.183.225.53',
  // ... add all Helius IPs
];

app.use('/webhook', (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  
  if (!ALLOWED_IPS.includes(clientIP)) {
    console.log(`❌ Blocked request from: ${clientIP}`);
    return res.status(403).send('Forbidden');
  }
  
  next();
});
```

### 3. Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minut
  max: 100, // max 100 requests/minut
  message: 'Too many requests'
});

app.use('/webhook', limiter);
```

**Instalează:**
```powershell
npm install express-rate-limit
npm install --save-dev @types/express-rate-limit
```

---

## 📊 Comparație Opțiuni

| Criteriu | Railway | Heroku | Ngrok Paid | VPS |
|----------|---------|--------|------------|-----|
| **Cost** | $5/lună (500h gratuit) | $5/lună | $8/lună | $6/lună (DO) |
| **Setup Time** | ⭐⭐⭐⭐⭐ (5 min) | ⭐⭐⭐⭐ (15 min) | ⭐⭐⭐⭐⭐ (5 min) | ⭐⭐ (60 min) |
| **URL Permanent** | ✅ | ✅ | ✅ | ✅ |
| **HTTPS** | ✅ Auto | ✅ Auto | ✅ Auto | ⚠️ Manual (certbot) |
| **Logs** | ✅ Dashboard | ✅ CLI | ✅ Dashboard | ⚠️ Manual (PM2) |
| **Auto Deploy** | ✅ Git integration | ✅ Git integration | ❌ | ⚠️ Manual |
| **Control** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Scalability** | ✅ Auto | ✅ Auto | ❌ | ✅ Manual |
| **Recomandare** | ✅ **BEST pentru începători** | ✅ Pentru stabilitate | ⚠️ Doar dacă vrei local | ✅ Pentru control maxim |

---

## 🎯 Recomandarea Mea

### Pentru Dezvoltare/Teste
1. **Localtunnel** (gratuit, simplu) - ce ai acum
2. **Ngrok Free** (mai stabil decât localtunnel)

### Pentru Production (primele 1-2 luni)
1. ✅ **Railway** - cel mai rapid de setat, gratuit 500h/lună
2. Heroku - dacă vrei stabilitate maximă

### Pentru Long-term (după 3+ luni)
1. ✅ **VPS (Hetzner)** - €4/lună, control total
2. Ngrok Paid - dacă vrei să rămâi local

---

## 📝 Checklist Post-Deploy

După deploy pe oricare platformă:

- [ ] ✅ Server răspunde la health check
- [ ] ✅ URL-ul Helius actualizat
- [ ] ✅ Test manual webhook funcționează
- [ ] ✅ Primul eveniment live salvat în logs
- [ ] ✅ Logs persistente configurate
- [ ] ✅ Monitoring setat (opcional: UptimeRobot)
- [ ] ✅ Backup logs setat (opcional)
- [ ] ✅ Secret token configurat (pentru securitate)

---

## 🆘 Troubleshooting

### Railway: "Application failed to respond"
```bash
# Verifică că portul e dinamic:
const PORT = process.env.PORT || 3000;

# Verifică logs în Railway dashboard
```

### Heroku: "Error H10 (App crashed)"
```powershell
# Vezi logs
heroku logs --tail --app pumpfun-webhook

# Restart
heroku restart --app pumpfun-webhook
```

### VPS: "502 Bad Gateway"
```bash
# Verifică că aplicația rulează
pm2 status

# Restart
pm2 restart webhook

# Verifică nginx
sudo nginx -t
sudo systemctl status nginx
```

### Helius: "Webhook failed"
- Verifică că URL-ul e corect (include `/webhook`)
- Verifică că serverul răspunde (200 OK)
- Verifică logs pentru erori
- Recrează webhook-ul în Helius dashboard

---

**🚀 Succes la deploy! După deploy, sistemul va fi complet production-ready.**

---

*Pentru întrebări sau probleme, verifică logs-urile platformei respective.*
