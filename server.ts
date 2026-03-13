import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import fs from "fs";

const db = new Database("stampsnap.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS gallery (
    id TEXT PRIMARY KEY,
    original_url TEXT,
    stamped_url TEXT,
    timestamp TEXT,
    location_json TEXT,
    settings_json TEXT
  );
  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    name TEXT,
    settings_json TEXT
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/gallery", (req, res) => {
    const rows = db.prepare("SELECT * FROM gallery ORDER BY timestamp DESC").all();
    res.json(rows.map((r: any) => ({
      ...r,
      location: JSON.parse(r.location_json),
      settings: JSON.parse(r.settings_json)
    })));
  });

  app.post("/api/gallery", (req, res) => {
    const { id, originalUrl, stampedUrl, timestamp, location, settings } = req.body;
    db.prepare(`
      INSERT INTO gallery (id, original_url, stamped_url, timestamp, location_json, settings_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, originalUrl, stampedUrl, timestamp, JSON.stringify(location), JSON.stringify(settings));
    res.json({ success: true });
  });

  app.get("/api/templates", (req, res) => {
    const rows = db.prepare("SELECT * FROM templates").all();
    res.json(rows.map((r: any) => ({
      ...r,
      settings: JSON.parse(r.settings_json)
    })));
  });

  app.post("/api/templates", (req, res) => {
    const { id, name, settings } = req.body;
    db.prepare(`
      INSERT INTO templates (id, name, settings_json)
      VALUES (?, ?, ?)
    `).run(id, name, JSON.stringify(settings));
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
