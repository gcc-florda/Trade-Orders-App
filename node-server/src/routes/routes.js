import { Router } from "express";
import tradeMiddleware from "../middleware/trade.js";
import TradeController from "../controllers/trade.js";

const router = Router();
const tradeController = new TradeController();
const INSTANCE = process.env.INSTANCE_NAME

router.get("/health", (_req, res) => {
    res.send(`Trade App ${INSTANCE} is running`);
});

router.post("/trade", tradeMiddleware, async (req, res) => await tradeController.addTrade(req, res));

router.get("/trades", (req, res) => tradeController.getTrades(req, res));

export default router;