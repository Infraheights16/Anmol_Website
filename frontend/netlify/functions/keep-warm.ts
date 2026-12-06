// Keeps the API warm. Netlify runs this every 5 minutes (schedule in
// netlify.toml); it asks the API "are you up?" (GET /api/health).
//
// Why: a Netlify Function that hasn't run for a while is shut down. The
// next visitor then waits for a "cold start": Node starts, the backend
// loads, MongoDB connects (often 1-3 seconds in total). A ping every few
// minutes keeps one copy of the API running and connected, so most
// visitors get the fast path. Cost: ~8,600 tiny calls a month, well inside
// the free plan's 125,000.
//
// (A busy moment can still start a second copy, which starts cold; this
// covers the common quiet-shop case.)

const handler = async (): Promise<{ statusCode: number }> => {
  // URL = the site's main address, set by Netlify in every function.
  const url = `${process.env.URL}/api/health`;
  const started = Date.now();
  try {
    const res = await fetch(url, { headers: { "user-agent": "anmol-keep-warm" } });
    console.log(`[keep-warm] ${res.status} in ${Date.now() - started}ms`);
  } catch (err) {
    console.error("[keep-warm] ping failed:", err instanceof Error ? err.message : err);
  }
  return { statusCode: 200 };
};

// CommonJS on purpose: Netlify strips the TypeScript types from this file
// but keeps "export", and then runs it as CommonJS, which crashes on
// "export" (seen on the first deploy preview). So the handler is attached
// with exports.handler, which works in both.
exports.handler = handler;
