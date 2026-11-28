// Loads .env and checks that every required setting is present.
// Failing here, at startup, with a clear message beats failing later with
// "secret or public key must be provided" (Day 9) in the middle of a request.

require("dotenv").config({ quiet: true });

const REQUIRED = ["MONGODB_URI"];

const missing = REQUIRED.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `[config] Missing required environment variable(s): ${missing.join(", ")}\n` +
      "         Copy backend/.env.example to backend/.env and fill it in."
  );
  process.exit(1);
}

module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 4000,
  MONGODB_URI: process.env.MONGODB_URI,
};
