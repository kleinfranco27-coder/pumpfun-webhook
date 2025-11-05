import puppeteer from 'puppeteer';

(async () => {
  console.log('🚀 Pornire browser...');
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  // Deschide pagina Birdeye (dummy page) doar pentru WS
  await page.goto('https://example.com');

  const wsUrl = 'wss://public-api.birdeye.so/socket/solana?x-api-key=2a41c57292f24bc0b3b400ca2155ab29';

  await page.evaluate((wsUrl) => {
    const ws = new WebSocket(wsUrl);
    ws.onopen = () => console.log('✅ Conectat la Birdeye WS (Browser)');
    ws.onmessage = (msg) => console.log('🟢 Mesaj WS:', msg.data);
    ws.onerror = (err) => console.error('❌ WS error (Browser):', err);
    ws.onclose = () => console.log('🔌 WS închis');
  }, wsUrl);
})();
