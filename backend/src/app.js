// The Express app: middleware and routes, but no app.listen() and no
// database connection. Keeping those in index.js means the app can be
// loaded on its own (for tests, or scripts) without starting a server.

const express = require("express");

const healthRoutes = require("./routes/health");
const productRoutes = require("./routes/products");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Don't advertise "X-Powered-By: Express" to every visitor.
app.disable("x-powered-by");

// On Render/Netlify the app sits behind a proxy; this makes req.ip the
// visitor's real IP, which the rate limiter will need later.
app.set("trust proxy", 1);

// Parse JSON bodies (Day 3: without this, req.body is undefined).
// The size limit stops someone posting a 50 MB "contact message".
app.use(express.json({ limit: "20kb" }));

// ---- Routes ----
app.use("/api/health", healthRoutes);
app.use("/api/products", productRoutes);

// ---- Must come last ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
