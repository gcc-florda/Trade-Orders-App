import { randomUUID } from "crypto";
import { getChannel } from "../config/rabbit.js";

class TradeService {
    constructor() {
        this.trades = [];
    }

    async addTrade(userId, symbol, side, quantity) {
        const trade = {
            id: randomUUID(),
            userId,
            symbol,
            side,
            quantity,
            status: 0,
            timestamp: new Date().toISOString()
        }

        console.log("Sending trade ", trade.id, trade.symbol, trade.side, trade.quantity);

        this.trades.push(trade);

        const channel = await getChannel();
        channel.sendToQueue("trades", Buffer.from(JSON.stringify(trade)));

        return trade;
    }

    getTrades() {
        return this.trades;
    }
}

export default TradeService;