import express from 'express';
import { Connection, clusterApiUrl } from '@solana/web3.js';
import fs from 'fs';
import path from 'path';

const app = express();
const port = process.env.PORT || 3000; // Railway va seta PORT automat

// Middleware pentru parsare JSON
app.use(express.json());

// Funcție pentru salvarea datelor într-un fișier JSON
const saveTransaction = (data: any) => {
    const logDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
        console.log(`📁 Folder logs creat: ${logDir}`);
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = path.join(logDir, `transaction-${timestamp}.json`);
    
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
    console.log(`💾 Tranzacție salvată în: ${filename}`);
};

// Endpoint pentru webhook Helius
app.post('/webhook', (req, res) => {
    // FARA verificare autentificare - acceptam orice cereri de la Helius
    const data = req.body;
    console.log('🔔 Webhook primit la:', new Date().toISOString());
    console.log('📦 Date primite:', JSON.stringify(data, null, 2));
    
    try {
        // Salvăm datele primite
        saveTransaction(data);
        
        // Procesăm fiecare tranzacție
        if (Array.isArray(data)) {
            data.forEach((tx: any) => {
                console.log('🔄 Procesare tranzacție:', tx.signature || 'Unknown');
                // Aici poți adăuga logica specifică pentru procesarea tranzacțiilor
            });
        }
        
        res.status(200).json({ success: true, message: 'Webhook procesat cu succes' });
    } catch (error) {
        console.error('❌ Eroare la procesarea webhook:', error);
        res.status(500).json({ success: false, error: 'Eroare internă server' });
    }
});

// Endpoint de health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(port, () => {
    console.log(`
🚀 Server webhook pornit!
🌍 URL local: http://localhost:${port}
🔔 Endpoint webhook: http://localhost:${port}/webhook
❤️ Health check: http://localhost:${port}/health
    `);
});