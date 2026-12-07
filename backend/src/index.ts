// Entry point for running the API as a normal server (npm run dev / start).
// Connect to the database FIRST, then start listening: a server that
// accepts requests before the DB is ready just returns errors.

import { MONGODB_URI, NODE_ENV, PORT } from "./config/env";
import { connectDB, disconnectDB } from "./config/db";
import { app } from "./app";

async function start(): Promise<void> {
  await connectDB(MONGODB_URI);

  const server = app.listen(PORT, () => {
    console.log(`[server] Anmol API (${NODE_ENV}) listening on http://localhost:${PORT}`);
  });

  // Finish in-flight requests and close the DB cleanly on Ctrl+C or a
  // host's restart signal, instead of dying mid-order.
  const shutdown = (signal: string) => {
    console.log(`[server] ${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

start().catch((err: Error) => {
  console.error("[server] Failed to start:", err.message);
  process.exit(1);
});
