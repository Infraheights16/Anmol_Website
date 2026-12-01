// Loads .env and checks that every required setting is present.
// Failing here, at startup, with a clear message beats failing later with
// "secret or public key must be provided" (Day 9) in the middle of a request.

// Which settings file?
//  - npm run dev / seed / create-admin  -> backend/.env (dev), via dotenv
//  - npm run seed:uat etc.              -> node --env-file=.env.uat loads it
//    BEFORE this file runs and sets ENV_NAME=uat. Then we must NOT also load
//    .env, or any setting missing from .env.uat would be filled in from dev
//    (e.g. the dev admin password ending up on the UAT admin).
//  - Render / production                -> real environment variables, no file
if (!process.env.ENV_NAME) {
  require("dotenv").config({ quiet: true });
}

const REQUIRED = ["MONGODB_URI", "JWT_SECRET"];

const missing = REQUIRED.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `[config] Missing required environment variable(s): ${missing.join(", ")}\n` +
      "         Copy backend/.env.example to backend/.env and fill it in."
  );
  process.exit(1);
}

// The key that signs admin login tokens. Anyone who knows it can forge a
// login, so it must be long and random - never a word like "secret".
if (process.env.JWT_SECRET.length < 32) {
  console.error("[config] JWT_SECRET must be at least 32 characters. See .env.example.");
  process.exit(1);
}

// Email is OPTIONAL. With MAIL_USER + MAIL_APP_PASSWORD set, the owner is
// emailed about each enquiry; without them, enquiries are still saved and
// show up in the admin panel.
const mail = {
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.MAIL_PORT) || 465,
  user: process.env.MAIL_USER || "",
  pass: process.env.MAIL_APP_PASSWORD || "",
  // Where enquiry alerts go. Defaults to the sending account itself.
  to: process.env.MAIL_TO || process.env.MAIL_USER || "",
};
mail.enabled = Boolean(mail.user && mail.pass);

module.exports = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 4000,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  // How many proxies in front of the app ADD to X-Forwarded-For.
  // Local: 0 (Vite's dev proxy doesn't add one).
  // Live: Netlify -> Render's load balancer -> app = 2. See app.js.
  TRUST_PROXY_HOPS: Number(process.env.TRUST_PROXY_HOPS ?? 0),
  MAIL: mail,
};
