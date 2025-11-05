import fs from 'fs';
import path from 'path';
import WebSocket from 'ws';
import puppeteer from 'puppeteer';
import axios from 'axios';
import { Keypair, Connection, clusterApiUrl } from '@solana/web3.js';

// --- CONFIG ---
const WALLET_FILE = path.join(__dirname, 'wallet.json');
const SOLANA_RPC = clusterApiUrl('mainnet-beta');

// --- LOAD WALLET ---
if (!fs.existsSync(WALLET_FILE)) {
  console.error('❌ Wallet file not found:', WALLET_FILE);
  process.exit(1);
}

const secretKey = Uint8Array.from(JSON.parse(fs.readFileSync(WALLET_FILE, 'utf8')));
const wallet = Keypair.fromSecretKey(secretKey);

// --- SOLANA CONNECTION ---
const connection = new Connection(SOLANA_RPC);
(async () => {
  const balance = await connection.getBalance(wallet.publicKey);
  console.log('✅ WALLET REAL:', wallet.publicKey.toBase58());
  console.log('💰 SOL Balance:', balance / 1e9);
})();

// --- BROWSER SETUP ---
(async () => {
  console.log('🚀 Pornire browser...');
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  console.log('✅ Browser deschis');
})();

// --- HELIUS WS ---
console.log('🚀 Conectare la Helius WS...');

// Citește configurația Helius din variabilele de mediu
const heliusWsUrl = process.env.HELIUS_WS_URL || '';
const heliusApiKey = process.env.HELIUS_API_KEY || '';
const heliusMode = (process.env.HELIUS_MODE || 'ws').toLowerCase(); // 'ws' sau 'rest'

// Alege modul: websocket (ws) sau REST polling (rest)
if (heliusMode === 'ws') {
  // Conectare folosind Node WebSocket (ws)
  (async () => {
    try {
      const apiKey = heliusApiKey || '5f04f19f-e731-450b-b2a8-366866b25b95';
      let wsUrl = '';

      if (heliusWsUrl) {
        wsUrl = heliusWsUrl.includes('wss://') || heliusWsUrl.includes('ws://') ? heliusWsUrl : `wss://${heliusWsUrl}`;
        if (!wsUrl.includes('?') && apiKey) wsUrl = `${wsUrl}?api-key=${apiKey}`;
      } else {
        // URL-ul implicit Helius WS când este furnizat doar API key
        wsUrl = `wss://ws.helius.xyz?api-key=${apiKey}`;
      }

      console.log('Se folosește URL-ul WS:', wsUrl);
      const wsClient = new WebSocket(wsUrl);

      wsClient.on('open', () => {
        console.log('✅ WebSocket open:', wsUrl);

        // NOTE: Helius may expect a different subscribe payload. Provide the exact format and I will update.
        const subscribeMsg = { type: 'subscribe', channels: ['new_tokens'], apiKey };
        try {
          wsClient.send(JSON.stringify(subscribeMsg));
          console.log('➡️ Sent subscribe:', subscribeMsg);
        } catch (e) {
          console.error('❌ Failed to send subscribe:', e);
        }
      });

      wsClient.on('message', (msg) => {
        try {
          const data = JSON.parse(msg.toString());
          console.log('📩 Message:', data);
        } catch (err) {
          console.log('📩 Raw message:', msg.toString());
        }
      });

      wsClient.on('error', (err) => {
        console.error('❌ WebSocket error:', err && err.message ? err.message : err);
      });

      wsClient.on('close', (code, reason) => {
        console.log('🔌 WebSocket closed', code, reason && reason.toString());
      });
    } catch (err) {
      console.error('❌ Failed to initialize WS client:', err);
    }
  })();
} else {
  // REST polling mode
  (async () => {
    try {
      const apiKey = heliusApiKey || '2a41c57292f24bc0b3b400ca2155ab29';
      // Use HELIUS_REST_URL or fallback to a default (user should provide full endpoint)
      const restUrl = process.env.HELIUS_REST_URL || process.env.BIRDEYE_REST_URL || '';

      if (!restUrl) {
        console.error('❌ REST mode selected but no HELIUS_REST_URL or BIRDEYE_REST_URL provided. Set HELIUS_REST_URL env to the full polling endpoint.');
        return;
      }

      console.log('🔁 Starting REST polling:', restUrl);

      const intervalMs = parseInt(process.env.POLL_INTERVAL_MS || '3000', 10);

      const poll = async () => {
        try {
          const resp = await axios.get(restUrl, {
            params: { apiKey },
            headers: { 'x-api-key': apiKey, Accept: 'application/json' },
            timeout: 10000,
          });

          if (resp.status !== 200) {
            console.warn('⚠️ REST poll non-200:', resp.status, resp.statusText);
            return;
          }

          const data = resp.data;
          // Generic handling: if it's an array, iterate; else log
          if (Array.isArray(data)) {
            data.forEach((item) => console.log('📩 REST item:', item));
          } else {
            console.log('📩 REST data:', data);
          }
        } catch (err: any) {
          console.error('❌ REST poll error:', err && err.message ? err.message : err);
        }
      };

      // Initial immediate poll
      await poll();
      setInterval(poll, intervalMs);
    } catch (err) {
      console.error('❌ Failed to start REST polling:', err);
    }
  })();
}
