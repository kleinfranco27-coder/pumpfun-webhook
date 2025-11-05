import WebSocket from 'ws';
import axios from 'axios';
import { Connection, Keypair, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import bs58 from 'bs58';
import * as dotenv from 'dotenv';

dotenv.config();

const config = {
  privateKey: process.env.PRIVATE_KEY || '',
  solAmount: 0.001,
  profitTarget: 1.10, // 10% profit
  webhookPort: 3000,
  birdeyeWS: 'wss://public-api.birdeye.so/socket/solana?x-api-key=2a41c57292f24bc0b3b400ca2155ab29',
  jupiterAPI: 'https://quote-api.jup.ag/v6/quote',
};

let wallet: Keypair;
let connection: Connection;
let ws: WebSocket;
let activePositions: any[] = [];

async function initBot() {
  wallet = Keypair.fromSecretKey(bs58.decode(config.privateKey));
  connection = new Connection('https://api.mainnet-beta.solana.com');

  const balance = await connection.getBalance(wallet.publicKey);
  console.log('✅ WALLET REAL:', wallet.publicKey.toBase58());
  console.log('💰 SOL Balance:', (balance / LAMPORTS_PER_SOL).toFixed(6));

  connectWebSocket();
}

function connectWebSocket() {
  ws = new WebSocket(config.birdeyeWS);

  ws.on('open', () => {
    console.log('✅ Connected to Birdeye WebSocket');

    const subscribeMessage = {
      type: 'SUBSCRIBE',
      channels: [
        {
          name: 'new_listings',
          network: 'solana'
        }
      ]
    };
    ws.send(JSON.stringify(subscribeMessage));
  });

  ws.on('message', async (data: string) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === 'new_listing') {
        const tokenMint = msg.data.mint;
        console.log(`🎯 New token detected: ${msg.data.symbol} (${tokenMint})`);
        await buyToken(tokenMint);
      }
    } catch (error) {
      console.log('❌ WS message parse error:', error.message);
    }
  });

  ws.on('close', () => {
    console.log('🔌 WebSocket closed, reconnecting in 5s...');
    setTimeout(connectWebSocket, 5000);
  });

  ws.on('error', (err) => {
    console.log('❌ WebSocket error:', err.message);
  });
}

async function buyToken(tokenMint: string) {
  try {
    const balance = await connection.getBalance(wallet.publicKey);
    if (balance < config.solAmount * LAMPORTS_PER_SOL) {
      console.log('❌ Not enough SOL to buy');
      return;
    }

    // Jupiter swap quote
    const amount = config.solAmount * 1e9; // convert SOL to lamports
    const quoteResp = await axios.get(`${config.jupiterAPI}/quote`, {
      params: {
        inputMint: tokenMint,
        outputMint: 'So11111111111111111111111111111111111111112', // SOL
        amount: Math.floor(amount),
        slippageBps: 1000
      }
    });

    if (!quoteResp.data || !quoteResp.data.data || quoteResp.data.data.length === 0) {
      console.log('❌ No quote found for token');
      return;
    }

    const swapResp = await axios.post(`${config.jupiterAPI}/swap`, {
      quoteResponse: quoteResp.data,
      userPublicKey: wallet.publicKey.toBase58()
    });

    const swapTx = swapResp.data.swapTransaction;
    const tx = Transaction.from(Buffer.from(swapTx, 'base64'));
    tx.feePayer = wallet.publicKey;
    const { blockhash } = await connection.getRecentBlockhash();
    tx.recentBlockhash = blockhash;

    tx.sign(wallet);
    const sig = await connection.sendRawTransaction(tx.serialize());
    console.log(`🛒 Bought token: ${tokenMint} — TX: ${sig}`);

    activePositions.push({
      mint: tokenMint,
      buyTx: sig,
      buyTime: Date.now(),
      buyPrice: config.solAmount
    });
  } catch (error: any) {
    console.log('❌ Error buying token:', error.message);
  }
}

async function monitorPositions() {
  for (let i = activePositions.length - 1; i >= 0; i--) {
    const pos = activePositions[i];
    try {
      // Get current price via Jupiter quote (simplified)
      const quoteResp = await axios.get(`${config.jupiterAPI}/quote`, {
        params: {
          inputMint: pos.mint,
          outputMint: 'So11111111111111111111111111111111111111112',
          amount: Math.floor(pos.buyPrice * 1e9),
          slippageBps: 1000
        }
      });

      if (quoteResp.data && quoteResp.data.data && quoteResp.data.data.length > 0) {
        const currentValue = quoteResp.data.data[0].outAmount / 1e9;
        if (currentValue >= pos.buyPrice * config.profitTarget) {
          console.log(`💰 Selling token ${pos.mint} for profit`);
          // Here you would call swap sell logic (same as buy but reversed)
          activePositions.splice(i, 1);
        }
      }
    } catch (error) {
      console.log('❌ Error monitoring position:', error.message);
    }
  }
}

setInterval(monitorPositions, 30_000);
initBot();
