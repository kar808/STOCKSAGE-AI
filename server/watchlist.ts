import express from "express";
import { db } from "./db";
import { authenticateToken } from "./auth";
import yahooFinance from "yahoo-finance2";

export const watchlistRouter = express.Router();

watchlistRouter.get("/", authenticateToken, async (req: any, res) => {
  const userId = req.user.userId;
  const items: any = db.prepare("SELECT ticker FROM watchlist WHERE userId = ?").all(userId);
  
  const tickers = items.map((i: any) => i.ticker);
  if (tickers.length === 0) return res.json([]);

  const quotes = await Promise.all(tickers.map(async (ticker: string) => {
    try {
      const q = await yahooFinance.quote(ticker);
      return { ticker, price: q.regularMarketPrice, change: q.regularMarketChangePercent };
    } catch {
      return { ticker, price: null, change: null };
    }
  }));

  res.json(quotes);
});

watchlistRouter.post("/", authenticateToken, (req: any, res) => {
  const userId = req.user.userId;
  const { ticker } = req.body;
  try {
    db.prepare("INSERT INTO watchlist (userId, ticker) VALUES (?, ?)").run(userId, ticker);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: "Already in watchlist" });
  }
});

watchlistRouter.delete("/:ticker", authenticateToken, (req: any, res) => {
  const userId = req.user.userId;
  const { ticker } = req.params;
  db.prepare("DELETE FROM watchlist WHERE userId = ? AND ticker = ?").run(userId, ticker);
  res.json({ success: true });
});
