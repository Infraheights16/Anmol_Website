// Loads .env and checks that every required setting is present.
// Failing here, at startup, with a clear message beats failing later with
// "secret or public key must be provided" (Day 9) in the middle of a request.

import dotenv from "dotenv";

// Which settings file?
//  - npm run dev / seed / create-admin  -> backend/.env (dev), via dotenv
//  - npm run seed:uat etc.              -> tsx --env-file=.env.uat loads it
//    BEFORE this file runs and sets ENV_NAME=uat. Then we must NOT also load
//    .env, or any setting missing from .env.uat would be filled in from dev
//    (e.g. the dev admin password ending up on the UAT admin).
//  - Netlify / production                -> real environment variables, no file
if (!process.env.ENV_NAME) {
  dotenv.config({ quiet: true });
}

const REQUIRED = ["MONGODB_URI", "JWT_SECRET"] as const;

const missing = REQUIRED.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(
    `[config] Missing required environment variable(s): ${missing.join(", ")}\n` +
      "         Copy backend/.env.example to backend/.env and fill it in."
  );
  process.exit(1);
}

// Safe after the check above; TypeScript can't see through process.exit,
// so we read them once here into plain strings.
const MONGODB_URI = process.env.MONGODB_URI as string;
const JWT_SECRET = process.env.JWT_SECRET as string;

// The key that signs admin login tokens. Anyone who knows it can forge a
// login, so it must be long and random - never a word like "secret".
if (JWT_SECRET.length < 32) {
  console.error("[config] JWT_SECRET must be at least 32 characters. See .env.example.");
  process.exit(1);
}

export interface MailSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  /** The address emails come FROM (Brevo: a verified sender). */
  from: string;
  /** Where shop alerts go (empty = the contact email in the shop settings). */
  to: string;
  enabled: boolean;
}

// Email is OPTIONAL. With MAIL_USER + MAIL_APP_PASSWORD set, customers get
// order and status emails and the shop gets alerts; without them,
// everything is still saved and shows up in the admin panel and My Orders.
// Brevo: MAIL_HOST=smtp-relay.brevo.com, MAIL_PORT=587, MAIL_USER = the SMTP
// login Brevo shows, MAIL_APP_PASSWORD = an SMTP key, MAIL_FROM = a sender
// address verified in Brevo.
const mailUser = process.env.MAIL_USER || "";
const mailPass = process.env.MAIL_APP_PASSWORD || "";
export const MAIL: MailSettings = {
  host: process.env.MAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.MAIL_PORT) || 465,
  user: mailUser,
  pass: mailPass,
  from: process.env.MAIL_FROM || mailUser,
  to: process.env.MAIL_TO || "",
  enabled: Boolean(mailUser && mailPass),
};

export const NODE_ENV = process.env.NODE_ENV || "development";
export const PORT = Number(process.env.PORT) || 4000;
export { MONGODB_URI, JWT_SECRET };

// How many proxies in front of the app ADD to X-Forwarded-For.
// Local: 0 (Vite's dev proxy doesn't add one). Netlify Function: 0 (the
// function hands over the real IP itself, see netlify/functions/api.js).
export const TRUST_PROXY_HOPS = Number(process.env.TRUST_PROXY_HOPS ?? 0);

// ---- Customer sign-in with Google ----
// The OAuth "Web client ID" from Google Cloud Console (APIs & Services ->
// Credentials). Not a secret: the browser needs the same value
// (VITE_GOOGLE_CLIENT_ID). Empty = sign-in (and so ordering) is switched off.
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";

// LOCAL TESTING ONLY: accept fake sign-ins ("test:<email>:<name>") so the
// order flow can be tried without a Google account. Refused anywhere that
// isn't a plain local run: in production, and in the Netlify function
// (which sets ENV_NAME) - there it stops the server instead of opening a
// back door.
export const AUTH_TEST_MODE = process.env.AUTH_TEST_MODE === "true";
if (AUTH_TEST_MODE && (process.env.NODE_ENV === "production" || process.env.ENV_NAME)) {
  console.error("[config] AUTH_TEST_MODE is for local development only. Remove it.");
  process.exit(1);
}
