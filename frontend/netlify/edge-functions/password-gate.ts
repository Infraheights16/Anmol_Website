/**
 * Pre-launch password gate.
 *
 * Runs at Netlify's edge in front of every request. Until the visitor sends
 * valid HTTP Basic credentials the site returns 401, so no HTML, CSS, image
 * or route is ever delivered - there is nothing to bypass client-side.
 *
 * Credentials come from environment variables set in the Netlify UI, never
 * from this repo:
 *
 *   PREVIEW_PASSWORD   required - the shared password
 *   PREVIEW_USER       optional - defaults to "anmol"
 *
 * REMOVE THIS FILE BEFORE LAUNCH.
 */

// Minimal types for what Netlify's Deno runtime provides, so this file
// needs no extra dependency.
declare const Netlify: { env: { get(name: string): string | undefined } };

interface EdgeContext {
  /** Passes the request on to the site and returns its response. */
  next(): Promise<Response>;
}

const REALM = "Anmol Eggs preview";

export default async (request: Request, context: EdgeContext): Promise<Response> => {
  const password = Netlify.env.get("PREVIEW_PASSWORD");

  // Fail OPEN when no password is configured. If this failed closed, a
  // missing or mistyped variable would lock everyone out of the site,
  // including you - and the fix would need a redeploy to verify.
  if (!password) {
    return context.next();
  }

  const user = Netlify.env.get("PREVIEW_USER") || "anmol";
  const expected = "Basic " + btoa(`${user}:${password}`);
  const provided = request.headers.get("authorization") || "";

  if (provided !== expected) {
    return new Response("Authentication required.", {
      status: 401,
      headers: {
        "WWW-Authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
        "Cache-Control": "no-store",
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  return context.next();
};

export const config = {
  path: "/*",
  // The keep-warm function pings this (it has no password). It only says
  // "the API is up", so nothing private is exposed.
  excludedPath: ["/api/health"],
};
