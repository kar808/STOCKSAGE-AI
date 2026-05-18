import express from "express";
import path from "path";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import * as dotenv from "dotenv";
import { initDb } from "./server/db";
import { authRouter } from "./server/auth";
import { stocksRouter } from "./server/stocks";
import { portfolioRouter } from "./server/portfolio";
import { watchlistRouter } from "./server/watchlist";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB
  initDb();

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.use("/api/auth", authRouter);
  app.use("/api/stocks", stocksRouter);
  app.use("/api/portfolio", portfolioRouter);
  app.use("/api/watchlist", watchlistRouter);

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: any, res: any) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
