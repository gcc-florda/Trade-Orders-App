import { SPX_BTC, XAU_BTC, BUY, SELL } from "../config/constants.js";

const tradeMiddleware = (req, res, next) => {

    const {symbol, side, quantity} = req.body;

    if (!quantity) {
        return res.status(400).json({ error: "Quantity is required" });
    }

    if (symbol !== SPX_BTC && symbol !== XAU_BTC) {
        return res.status(400).json({ error: "Invalid trade symbol" });
    }

    if (side != BUY && side != SELL) {
        return res.status(400).json({ error: "Invalid trade side" });
    }

    next();
};

export default tradeMiddleware;