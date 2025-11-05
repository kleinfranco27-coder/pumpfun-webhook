const WebSocket = require('ws');

// Read HELIUS_WS_URL or HELIUS_API_KEY from env
const heliusWsUrl = process.env.HELIUS_WS_URL;
const heliusApiKey = process.env.HELIUS_API_KEY || '';

let url = '';
if (heliusWsUrl) {
  url = heliusWsUrl;
  if (!/^wss?:\/\//.test(url)) url = `wss://${url}`;
  if (!url.includes('?') && heliusApiKey) url = `${url}?api-key=${heliusApiKey}`;
} else if (heliusApiKey) {
  url = `wss://ws.helius.xyz?api-key=${heliusApiKey}`;
} else {
  console.error('Please set HELIUS_API_KEY or HELIUS_WS_URL in environment');
  process.exit(1);
}

console.log('Connecting to:', url);

const ws = new WebSocket(url);
ws.on('open', () => console.log('NODE: open'));
ws.on('message', (m) => console.log('NODE: msg', m.toString()));
ws.on('error', (e) => console.error('NODE: err', e && e.message ? e.message : e));
ws.on('close', (c, r) => console.log('NODE: close', c, r && r.toString()));
