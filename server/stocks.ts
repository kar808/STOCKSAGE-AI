import express from "express";
import yahooFinance from "yahoo-finance2";
import { GoogleGenAI, Type } from "@google/genai";
import { getLSTMForecast } from "./ml";

export const stocksRouter = express.Router();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

stocksRouter.get("/search", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  try {
    const results = await yahooFinance.search(q as string);
    res.json(results.quotes);
  } catch (error) {
    res.status(500).json({ error: "Failed to search stocks" });
  }
});

stocksRouter.get("/:ticker/quote", async (req, res) => {
  const { ticker } = req.params;
  try {
    const quote = await yahooFinance.quote(ticker);
    res.json(quote);
  } catch (error) {
    res.status(500).json({ error: "Failed to get quote" });
  }
});

stocksRouter.get("/:ticker/history", async (req, res) => {
  const { ticker } = req.params;
  const { period = "1y" } = req.query;
  
  // Calculate period dates
  const end = new Date();
  const start = new Date();
  if (period === "1y") start.setFullYear(end.getFullYear() - 1);
  else if (period === "90d") start.setDate(end.getDate() - 90);
  else if (period === "2y") start.setFullYear(end.getFullYear() - 2);

  try {
    const result = await yahooFinance.chart(ticker, {
      period1: start,
      period2: end,
      interval: "1d",
    });
    res.json(result.quotes);
  } catch (error) {
    res.status(500).json({ error: "Failed to get historical data" });
  }
});

stocksRouter.get("/:ticker/forecast", async (req, res) => {
  const { ticker } = req.params;
  try {
    // Need at least 60 + some buffer days for 60-day lookback + training
    const end = new Date();
    const start = new Date();
    start.setFullYear(end.getFullYear() - 2); // 2 years as requested

    const result = await yahooFinance.chart(ticker, {
      period1: start,
      period2: end,
      interval: "1d",
    });

    const prices = result.quotes.map((q: any) => q.close).filter((p: any) => p != null);
    
    if (prices.length < 100) {
        return res.status(400).json({ error: "Insufficient historical data for forecasting" });
    }

    const forecast = await getLSTMForecast(prices);
    res.json(forecast);
  } catch (error) {
    console.error("Forecast error:", error);
    res.status(500).json({ error: "Failed to generate forecast" });
  }
});

stocksRouter.get("/:ticker/analysis", async (req, res) => {
  const { ticker } = req.params;
  try {
    // 1. Fetch 1 year of data
    const end = new Date();
    const start = new Date();
    start.setFullYear(end.getFullYear() - 1);
    const chartRes = await yahooFinance.chart(ticker, {
      period1: start,
      period2: end,
      interval: "1d",
    });
    const history = chartRes.quotes.filter((q: any) => q.close != null);

    // 2. Calculate Indicators
    const indicators = calculateIndicators(history);

    // 3. Fetch News
    const news = await yahooFinance.search(ticker);
    const headlines = news.news.slice(0, 5).map((n: any) => n.title).join("; ");

    // 4. Gemini Analysis
    const prompt = `You are a professional stock analyst. Analyze ${ticker} based on:
1. Current technical indicator values: ${JSON.stringify(indicators)}
2. Recent news headlines: ${headlines}

Provide:
- recommendation: one of "Strong Buy", "Buy", "Hold", "Sell", "Strong Sell"
- confidence: "Low", "Medium", or "High"
- key_factors: list of 3-5 bullet points explaining your reasoning
- risk_level: "Low", "Medium", "High", "Very High"
- news_sentiment: "Bullish", "Neutral", "Bearish"
- summary: 2-3 sentence summary for a retail investor

Return as JSON only.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: { type: Type.STRING },
            confidence: { type: Type.STRING },
            key_factors: { type: Type.ARRAY, items: { type: Type.STRING } },
            risk_level: { type: Type.STRING },
            news_sentiment: { type: Type.STRING },
            summary: { type: Type.STRING }
          }
        }
      }
    });

    res.json(JSON.parse(response.text));
  } catch (error) {
    console.error("Analysis error:", error);
    res.status(500).json({ error: "Failed to perform AI analysis" });
  }
});

function calculateIndicators(history: any[]) {
    const closes = history.map(h => h.close);
    
    const rsi = calculateRSI(closes);
    const sma20 = calculateSMA(closes, 20);
    const sma50 = calculateSMA(closes, 50);
    
    const lastClose = closes[closes.length - 1];
    
    return {
        lastClose,
        rsi: rsi[rsi.length - 1],
        sma20: sma20[sma20.length - 1],
        sma50: sma50[sma50.length - 1],
        // Mocking others for simplicity in this MVP but they are easy to add
        macd: "Neutral",
        bollinger: "Within range"
    };
}

function calculateSMA(data: number[], period: number) {
    const sma = [];
    for (let i = 0; i <= data.length - period; i++) {
        const sum = data.slice(i, i + period).reduce((a, b) => a + b, 0);
        sma.push(sum / period);
    }
    return sma;
}

function calculateRSI(data: number[], period = 14) {
    const rsi = [];
    let gains = 0;
    let losses = 0;

    for (let i = 1; i < data.length; i++) {
        const diff = data[i] - data[i - 1];
        if (diff >= 0) gains += diff;
        else losses -= diff;

        if (i >= period) {
            if (i > period) {
                const prevDiff = data[i - 1] - data[i - 2];
                if (prevDiff >= 0) gains -= prevDiff / period;
                else losses += prevDiff / period;
            }
            const avgGain = gains / period;
            const avgLoss = losses / period;
            const rs = avgGain / avgLoss;
            rsi.push(100 - (100 / (1 + rs)));
        }
    }
    return rsi;
}
