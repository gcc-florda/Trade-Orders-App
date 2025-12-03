import express from "express";
import { startRabbit, getChannel } from "./config/rabbit.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// Recordarorio: se pude mejorar procesando mensajes en mas de un server
const getTradeResults = async () => {
  try {
    const channel = await getChannel();
    const queue = "trades_results";

    await channel.assertQueue(queue, { durable: true });

    console.log(`Waiting for messages in ${queue}...`);

    channel.consume(queue, (message) => {
      if (message != null) {
        try {
          const content = message.content.toString();
          const tradeResult = JSON.parse(content);

          const trade = {
            id: tradeResult.id,
            userId: tradeResult.userId,
            symbol: tradeResult.symbol,
            side: tradeResult.side,
            quantity: tradeResult.quantity,
            status: tradeResult.status,
            timestamp: tradeResult.timestamp,
          };

          console.log("Trade result received:", trade.id, trade.symbol, trade.side, trade.quantity, trade.status, trade.timestamp);

        } catch (error) {
          console.error("Error processing message:", error);
        }
      }
    }), { noAck: true };

  } catch (error) {
    console.error("Error consuming messages:", error);
  }
}

const init = async () => {
  try {
    await startRabbit();
    
    await getTradeResults(); 

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
    
  } catch (error) {
    console.error("Error initializing server:", error);
    process.exit(1);
  }
}

init();