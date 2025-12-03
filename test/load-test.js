const API_URL = "http://localhost:8080/api/trade";
const TOTAL_REQUESTS = 1000;

const SYMBOLS = ["XAU_BTC", "SPX_BTC", "USO_BTC"];
const SIDES = ["BUY", "SELL"];

const generateRandomTrade = (i) => {
  return {
    userId: Math.floor(Math.random() * 1000),
    symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
    side: SIDES[Math.floor(Math.random() * SIDES.length)],
    quantity: parseFloat((Math.random() * 2).toFixed(4)),
    timestamp: new Date().toISOString()
  };
};

const sendTrade = async (index) => {
  const payload = generateRandomTrade(index);
  const start = performance.now();
  
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const end = performance.now();
    const duration = (end - start).toFixed(2);

    if (response.ok) {
      return { status: "ok", duration: parseFloat(duration) };
    } else {
      return { status: "error", duration: 0 };
    }
  } catch (error) {
    return { status: "fail", duration: 0 };
  }
};

const runLoadTest = async () => {
  const startTime = performance.now();

  for (let i = 0; i < TOTAL_REQUESTS; i++) {
    await sendTrade(i);
  }

  const endTime = performance.now();
  const totalTime = ((endTime - startTime) / 1000).toFixed(2);
    

  console.log("Test finished");
  console.log(`Total time: ${totalTime} seconds`);
  console.log(`Total sent: ${TOTAL_REQUESTS}`);
};

runLoadTest();