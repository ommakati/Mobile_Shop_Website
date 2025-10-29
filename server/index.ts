import "dotenv/config";
import 'dotenv/config';
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { ensureSchema, initPool } from "./db/mysql";
import { dbHealth, getProducts, createProduct, updateProduct, deleteProduct } from "./routes/products";
import { seedDefaults } from "./routes/seed";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // DB health and product CRUD
  app.get("/api/db/health", dbHealth);
  app.post("/api/db/seed", seedDefaults);
  app.get("/api/products", getProducts);
  app.post("/api/products", createProduct);
  app.put("/api/products/:id", updateProduct);
  app.delete("/api/products/:id", deleteProduct);

  // Initialize DB pool on startup (fire and forget)
  initPool().catch((e) => console.error('Failed to initialize DB pool', e));

  // Ensure schema on startup (fire and forget)
  if ((process.env.MYSQL_SKIP_MIGRATIONS ?? 'false').toLowerCase() !== 'true') {
    ensureSchema().catch((e) => console.error('Failed to ensure schema', e));
  }

  return app;
}
