import TradeService from "../services/trade.js";

class TradeController {
    constructor() {
        this.tradeService = new TradeService();
    }

    async addTrade(req, res) {
        try {
            const {userId, symbol, side, quantity} = req.body;
            const trade = await this.tradeService.addTrade(userId, symbol, side,quantity);

            if (!trade) {
                return res.status(400).json({ error: "Failed to add trade" });
            }

            return res.status(201).json({ message: "Trade added successfully", tradeId: trade.id });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }

    getTrades(req, res) {
        try {
            const trades = this.tradeService.getTrades();
            return res.status(200).json({ trades });
        } catch (e) {
            res.status(500).json({ error: e.message });
        }
    }
}

export default TradeController;