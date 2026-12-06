// The whole Express backend, running as ONE Netlify Function.
//
// Locally nothing changes: `npm run dev` in backend/ starts Express on
// port 4000 and Vite forwards /api to it. On Netlify there is no server
// that runs all the time. Instead, netlify.toml sends every /api/* request
// to this function; Netlify starts it on demand, and serverless-http turns
// Netlify's "event" into the req/res that Express understands.
//
// The code is the same app (backend/src/app.ts) - only how it's started
// differs. Netlify runs the JavaScript that `npm run build` in backend/
// compiles into backend/dist (see netlify.toml).

// Netlify's edge puts the visitor's real IP in x-nf-client-connection-ip
// (a visitor can't fake it). Inside a function there is no real network
// socket, so we hand that IP to serverless-http as the connection address
// and trust NO forwarding headers (hops = 0): req.ip - and the rate
// limiters - see the customer, and a fake X-Forwarded-For is ignored.
// Must be set BEFORE the backend reads its settings.
process.env.TRUST_PROXY_HOPS = "0";
process.env.ENV_NAME = process.env.ENV_NAME || "netlify"; // no .env file here

// Plain require() (not import) on purpose: the env lines above must run
// before the backend loads, and Netlify's bundler follows these exact paths.
// serverless-http is a frontend dependency, so it resolves from
// frontend/node_modules (a path into backend/node_modules was left out of
// the deploy once).
/* eslint-disable @typescript-eslint/no-require-imports */
const serverless: (app: ExpressApp) => (event: NetlifyEvent, context: NetlifyContext) => Promise<NetlifyResponse> =
  require("serverless-http");
const { app }: { app: ExpressApp } = require("../../../backend/dist/backend/src/app");
const { connectDB }: { connectDB: (uri: string, o?: { manageIndexes?: boolean }) => Promise<void> } =
  require("../../../backend/dist/backend/src/config/db");
const { MONGODB_URI }: { MONGODB_URI: string } = require("../../../backend/dist/backend/src/config/env");
/* eslint-enable @typescript-eslint/no-require-imports */

// The Express app, as far as this file cares (express is a backend package,
// so its types aren't installed in frontend/).
type ExpressApp = (...args: never[]) => unknown;

// Only the parts of Netlify's (AWS Lambda style) event we touch.
interface NetlifyEvent {
  path: string;
  headers?: Record<string, string | undefined>;
  requestContext?: { identity?: Record<string, unknown> } & Record<string, unknown>;
  [key: string]: unknown;
}
interface NetlifyContext {
  callbackWaitsForEmptyEventLoop?: boolean;
  [key: string]: unknown;
}
interface NetlifyResponse {
  statusCode: number;
  headers?: Record<string, string>;
  body?: string;
}

const handle = serverless(app);

// Netlify keeps a warm function alive between requests, so connect to
// MongoDB once and reuse the connection (a new connection per request
// would be slow and could hit Atlas's connection limit).
// manageIndexes: false -> skip Mongoose's start-up index checks (~2 s of
// every cold start); `npm run migrate` creates the indexes once per deploy.
let connecting: Promise<void> | null = null;
function ensureDB(): Promise<void> {
  if (!connecting) {
    connecting = connectDB(MONGODB_URI, { manageIndexes: false }).catch((err: unknown) => {
      connecting = null; // let the next request try again
      throw err;
    });
  }
  return connecting;
}

// Start connecting as soon as the function loads, not when the first
// request arrives: the connection then builds while Netlify finishes
// starting the function. Errors are handled per request below.
ensureDB().catch(() => {});

const handler = async (event: NetlifyEvent, context: NetlifyContext): Promise<NetlifyResponse> => {
  // Don't wait for the open DB connection to close before answering.
  context.callbackWaitsForEmptyEventLoop = false;

  // The request may arrive as /api/products (rewrite) or as
  // /.netlify/functions/api/products. Express routes expect /api/...
  event.path = event.path.replace(/^\/\.netlify\/functions\/api/, "/api");

  const headers = event.headers ?? {};
  const realIp = headers["x-nf-client-connection-ip"] || headers["client-ip"] || "127.0.0.1";
  // serverless-http uses this as req.socket.remoteAddress -> req.ip
  event.requestContext = { ...event.requestContext, identity: { ...event.requestContext?.identity, sourceIp: realIp } };

  try {
    await ensureDB();
  } catch (err) {
    console.error("[db] connect failed:", err instanceof Error ? err.message : err);
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: { code: "DB_UNAVAILABLE" } }), // shared/errors.ts
    };
  }

  return handle(event, context);
};

// CommonJS on purpose: Netlify strips the TypeScript types from this file
// but keeps "export", and then runs it as CommonJS, which crashes on
// "export" (seen on the first deploy preview). So the handler is attached
// with exports.handler, which works in both.
exports.handler = handler;
