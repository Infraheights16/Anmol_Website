// The Express app: middleware and routes, but no app.listen() and no
// database connection. Keeping those in index.js means the app can be
// loaded on its own (for tests, or scripts) without starting a server.

const express = require("express");
const { TRUST_PROXY_HOPS } = require("./config/env");
const cookieParser = require("cookie-parser");

const healthRoutes = require("./routes/health");
const productRoutes = require("./routes/products");
const contactRoutes = require("./routes/contact");
const orderRoutes = require("./routes/orders");
const deliveryRoutes = require("./routes/delivery");
const adminRoutes = require("./routes/admin");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Don't advertise "X-Powered-By: Express" to every visitor.
app.disable("x-powered-by");

// Each proxy in front of us adds the address it received the request from
// to the X-Forwarded-For header. "trust proxy" = N tells Express to skip
// the last N entries (our own proxies) and take the next one as req.ip:
// the customer's real IP, which the rate limiters count per.
// Too low  -> every customer looks like Netlify's IP and they share ONE limit.
// Too high -> a visitor could fake their IP by sending their own header.
// Check on the live site: log in to admin and look at "seenIp" in
// GET /api/admin/me - it should be YOUR public IP.
app.set("trust proxy", TRUST_PROXY_HOPS);

// Request logger: prints one line per request once the response is sent,
//   GET /api/products 200 41ms
// Proof, in the terminal, that a request really reached port 4000.
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
  });
  next();
});

// Parse JSON bodies (Day 3: without this, req.body is undefined).
// The size limit stops someone posting a 50 MB "contact message".
app.use(express.json({ limit: "20kb" }));

// Reads the Cookie header into req.cookies (the admin login lives there).
app.use(cookieParser());

// ---- Routes ----
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/delivery", deliveryRoutes);
app.use("/api/admin", adminRoutes);

// ---- Must come last ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
