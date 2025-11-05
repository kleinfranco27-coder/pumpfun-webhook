import puppeteer from "puppeteer";

(async () => {
  // 1️⃣ Deschidem browserul
  const browser = await puppeteer.launch({
    headless: false, // vezi ce se întâmplă în browser
    defaultViewport: null,
  });

  const page = await browser.newPage();

  console.log("🚀 Browser deschis. Conectare la Birdeye...");

  // 2️⃣ Executăm codul în contextul browserului
  await page.evaluate(() => {
    const apiKey = "2a41c57292f24bc0b3b400ca2155ab29"; // pune API key-ul tău Birdeye
    const ws = new WebSocket(`wss://public-api.birdeye.so/socket/solana?x-api-key=${apiKey}`);

    ws.onopen = () => {
      console.log("✅ Conectat la Birdeye WS (Browser)");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("🟢 Token nou primit:", data);
      } catch (err) {
        console.error("❌ Eroare parsare mesaj:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("❌ WebSocket error:", err);
    };

    ws.onclose = () => {
      console.log("🔌 WebSocket închis");
    };
  });

})();
