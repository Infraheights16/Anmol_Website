// The whole Express backend, running as ONE Netlify Function.
//
// Locally nothing changes: `npm run dev` in backend/ starts Express on
// port 4000 and Vite forwards /api to it. On Netlify there is no server
// that runs all the time. Instead, netlify.toml sends every /api/* request
// to this function; Netlify starts it on demand, and serverless-http turns
// Netlify's "event" into the req/res that Express understands.
//
// The code is the same app (backend/src/app.ts) - only how it's started
// differs. The backend is TypeScript: Netlify runs the JavaScript that
// `npm run build` in backend/ compiles into backend/dist (see netlify.toml).

// Netlify's edge puts the visitor's real IP in x-nf-client-connection-ip
// (a visitor can't fake it). Inside a function there is no real network
// socket, so we hand that IP to serverless-http as the connection address
// and trust NO forwarding headers (hops = 0): req.ip - and the rate
// limiters - see the customer, and a fake X-Forwarded-For is ignored.
// Must be set BEFORE the backend reads its settings.
process.env.TRUST_PROXY_HOPS = "0";
process.env.ENV_NAME = process.env.ENV_NAME || "netlify"; // no .env file here

// A frontend dependency, so it resolves normally from frontend/node_modules.
// (A hard-coded path into backend/node_modules was left out of the deploy.)
const serverless = require("serverless-http");
const { app } = require("../../../backend/dist/backend/src/app");
const { connectDB } = require("../../../backend/dist/backend/src/config/db");
const { MONGODB_URI } = require("../../../backend/dist/backend/src/config/env");

const handle = serverless(app);

// Netlify keeps a warm function alive between requests, so connect to
// MongoDB once and reuse the connection (a new connection per request
// would be slow and could hit Atlas's connection limit).
let connecting = null;
function ensureDB() {
  if (!connecting) {
    connecting = connectDB(MONGODB_URI).catch((err) => {
      connecting = null; // let the next request try again
      throw err;
    });
  }
  return connecting;
}

exports.handler = async (event, context) => {
  // Don't wait for the open DB connection to close before answering.
  context.callbackWaitsForEmptyEventLoop = false;

  // The request may arrive as /api/products (rewrite) or as
  // /.netlify/functions/api/products. Express routes expect /api/...
  event.path = event.path.replace(/^\/\.netlify\/functions\/api/, "/api");

  const headers = event.headers || {};
  const realIp = headers["x-nf-client-connection-ip"] || headers["client-ip"] || "127.0.0.1";
  // serverless-http uses this as req.socket.remoteAddress -> req.ip
  event.requestContext = { ...event.requestContext, identity: { ...event.requestContext?.identity, sourceIp: realIp } };

  try {
    await ensureDB();
  } catch (err) {
    console.error("[db] connect failed:", err.message);
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: { code: "DB_UNAVAILABLE" } }), // shared/errors.ts
    };
  }

  return handle(event, context);
};
