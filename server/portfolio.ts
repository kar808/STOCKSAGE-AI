import express from "express";
import { db } from "./db";
import { authenticateToken } from "./auth";
import yahooFinance from "yahoo-finance2";

export const portfolioRouter = express.Router();

portfolioRouter.get("/", authenticateToken, async (req: any, res) => {
  const userId = req.user.userId;
  const positions: any = db.prepare("SELECT * FROM portfolio WHERE userId = ?").all(userId);
  
  // Enlarge with real-time price
  const enrichedPositions = await Promise.all(positions.map(async (p: any) => {
    try {
      const quote = await yahooFinance.quote(p.ticker);
      return { ...p, currentPrice: quote.regularMarketPrice, changePercent: quote.regularMarketChangePercent };
    } catch {
      return { ...p, currentPrice: p.buyPrice, changePercent: 0 };
    }
  }));

  res.json(enrichedPositions);
});

portfolioRouter.post("/", authenticateToken, (req: any, res) => {
  const userId = req.user.userId;
  const { ticker, shares, buyPrice, buyDate } = req.body;
  db.prepare("INSERT INTO portfolio (userId, ticker, shares, buyPrice, buyDate) VALUES (?, ?, ?, ?, ?)")
    .run(userId, ticker, shares, buyPrice, buyDate || new Date().toISOString());
  res.json({ success: true });
});

portfolioRouter.delete("/:id", authenticateToken, (req: any, res) => {
  const userId = req.user.userId;
  const { id } = req.params;
  db.prepare("DELETE FROM portfolio WHERE id = ? AND userId = ?").run(id, userId);
  res.json({ success: true });
});

portfolioRouter.get("/analysis", authenticateToken, async (req: any, res) => {
  const userId = req.user.userId;
  const positions: any = db.prepare("SELECT * FROM portfolio WHERE userId = ?").all(userId);
  
  if (positions.length === 0) return res.json({ recommendations: [], analysis: "No data" });

  const enriched = await Promise.all(positions.map(async (p: any) => {
      const quote = await yahooFinance.quote(p.ticker);
      return { ...p, currentPrice: quote.regularMarketPrice };
  }));

  const totalValue = enriched.reduce((sum, p) => sum + (p.shares * p.currentPrice), 0);
  const allocation = enriched.map(p => ({
      ticker: p.ticker,
      weight: ((p.shares * p.currentPrice) / totalValue) * 100
  }));

  const recommendations = [];
  const overConcentrated = allocation.filter(a => a.weight > 25);
  if (overConcentrated.length > 0) {
      recommendations.push({
          type: "Warning",
          message: `Overconcentration risk in: ${overConcentrated.map(o => o.ticker).join(", ")}. Consider rebalancing.`
      });
  }

  res.json({ allocation, totalValue, recommendations });
});
