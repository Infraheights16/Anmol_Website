// GET /api/health - "is the API up, and can it reach the database?"
// Render pings this to decide whether a deploy is healthy, and it's the
// first thing to open when something looks broken.

const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

router.get("/", (req, res) => {
  const dbUp = mongoose.connection.readyState === 1; // 1 = connected

  res.status(dbUp ? 200 : 503).json({
    status: dbUp ? "ok" : "degraded",
    database: dbUp ? "connected" : "disconnected",
    uptimeSeconds: Math.round(process.uptime()),
  });
});

module.exports = router;
