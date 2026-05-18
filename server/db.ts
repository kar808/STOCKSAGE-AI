import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "stocksage.db");
export const db = new Database(dbPath);

export function initDb() {
  // Users table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      password TEXT
    )
  `).run();

  // Portfolio table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS portfolio (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      ticker TEXT,
      shares REAL,
      buyPrice REAL,
      buyDate TEXT,
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `).run();

  // Watchlist table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS watchlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      ticker TEXT,
      UNIQUE(userId, ticker),
      FOREIGN KEY(userId) REFERENCES users(id)
    )
  `).run();
}
