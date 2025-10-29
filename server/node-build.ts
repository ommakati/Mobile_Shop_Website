import path from "path";
import { createServer } from "./index.js";
import express from "express";

const app = createServer();
const port = process.env.PORT || 3000;

// Serve React build in production
const __dirname = import.meta.dirname;
const distPath = path.join(__dirname, "../client/dist"); // or "../spa" if that's your build folder
app.use(express.static(distPath));

// Handle client-side routing
app.get("*", (req, res) => {
  if (req.path.startsWith("/api/") || req.path.startsWith("/health")) {
    return res.status(404).json({ error: "API endpoint not found" });
  }
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
  console.log(`🔧 API base: http://localhost:${port}/api`);
});
