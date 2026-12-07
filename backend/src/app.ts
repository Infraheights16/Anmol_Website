// The Express app: middleware and routes, but no app.listen() and no
// database connection. Keeping those in index.ts means the app can be
// loaded on its own (the Netlify Function, tests, scripts) without
// starting a server.

import express from "express";
import cookieParser from "cookie-parser";
import { TRUST_PROXY_HOPS } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { adminRoutes } from "./routes/admin";
import { authRoutes } from "./routes/auth";
import { myRoutes } from "./routes/my";
import { contactRoutes } from "./routes/contact";
import { deliveryRoutes } from "./routes/delivery";
import { healthRoutes } from "./routes/health";
import { orderRoutes } from "./routes/orders";
import { productRoutes } from "./routes/products";
import { settingsRoutes } from "./routes/settings";

export const app = express();

// Don't advertise "X-Powered-By: Express" to every visitor.
app.disable("x-powered-by");

// Each proxy in front of us adds the address it received the request from
// to the X-Forwarded-For header. "trust proxy" = N tells Express to skip
// the last N entries (our own proxies) and take the next one as req.ip:
// the customer's real IP, which the rate limiters count per.
// Too low  -> every customer looks like the proxy's IP and they share ONE limit.
// Too high -> a visitor could fake their IP by sending their own header.
// Check on the live site: log in to admin and look at "seenIp" in
// GET /api/admin/me - it should be YOUR public IP.
app.set("trust proxy", TRUST_PROXY_HOPS);

// Request logger: prints one line per request once the response is sent,
//   GET /api/products 200 41ms
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

// Parse JSON bodies. The size limit stops someone posting a 50 MB "message".
app.use(express.json({ limit: "20kb" }));

// Reads the Cookie header into req.cookies (the admin login lives there).
app.use(cookieParser());

// ---- Routes ----
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/my", myRoutes);
app.use("/api/admin", adminRoutes);

// ---- Must come last ----
app.use(notFound);
app.use(errorHandler);
