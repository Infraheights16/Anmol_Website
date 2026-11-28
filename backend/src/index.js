// Entry point: connect to the database FIRST, then start listening
// (Day 7: a server that accepts requests before the DB is ready just
// returns errors).

const { PORT, MONGODB_URI, NODE_ENV } = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const app = require("./app");

async function start() {
  await connectDB(MONGODB_URI);

  const server = app.listen(PORT, () => {
    console.log(`[server] Anmol API (${NODE_ENV}) listening on http://localhost:${PORT}`);
  });

  // Render sends SIGTERM when it redeploys or restarts the service.
  // Finish in-flight requests and close the DB cleanly instead of dying mid-order.
  const shutdown = (signal) => {
    console.log(`[server] ${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err) => {
  console.error("[server] Failed to start:", err.message);
  process.exit(1);
});
