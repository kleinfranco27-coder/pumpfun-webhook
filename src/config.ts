export const config = {
  // Trading settings
  buyAmount: 0.001,           // SUMĂ MICĂ pentru test
  minLiquidity: 0.1,          // Lichiditate minimă
  maxLiquidity: 5,            // Lichiditate maximă
  slippage: 25,               // Slippage %
  
  // Bot settings
  enableTrading: false,       // Dezactivează tradingul
  researchMode: true,         // Doar monitorizare
  
  // RPC settings
  rpcUrl: process.env.RPC_URL || "https://api.mainnet-beta.solana.com",
  privateKey: process.env.PRIVATE_KEY,
};