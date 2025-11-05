import puppeteer from "puppeteer";

(async () => {
  console.log("🚀 Pornire browser...");
  
  const browser = await puppeteer.launch({
    headless: false, // vezi browserul
    defaultViewport: null,
    args: ["--start-maximized"]
  });

  const page = await browser.newPage();
  console.log("🚀 Browser deschis. Conectare la Birdeye WS...");

  await page.evaluate(() => {
    const wsUrl = "wss://public-api.birdeye.so/socket/solana";
    const apiKey = "2a41c57292f24bc0b3b400ca2155ab29";

    // Subprotocol Birdeye
    const ws = new WebSocket(wsUrl, ["birdeye-v1"]);

    ws.onopen = () => {
      console.log("✅ Conectat la Birdeye WS (Browser)");

      // Trimitem subscribe pentru tokenuri noi
      ws.send(JSON.stringify({
        action: "subscribe",
        channels: ["new_tokens"],
        apiKey: apiKey
      }));
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        console.log("🟢 Mesaj WS primit:", msg);
      } catch (err) {
        console.error("❌ Eroare parsare mesaj:", err);
      }
    };

    ws.onerror = (err) => {
      console.error("❌ WebSocket error:", err);
    };

    ws.onclose = () => {
      console.log("🔌 WebSocket closed");
    };
  });
})();
