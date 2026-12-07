// GET /api/health - "is the API up, and can it reach the database?"
// The first thing to open when something looks broken.

import { Router } from "express";
import mongoose from "mongoose";

export const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1; // 1 = connected

  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "degraded",
    database: dbUp ? "connected" : "disconnected",
    uptimeSeconds: Math.round(process.uptime()),
  });
});
