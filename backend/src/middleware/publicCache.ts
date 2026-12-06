// Caching for public answers that are the same for every visitor
// (products, shop settings).
//
//   Cache-Control: public, max-age=60
//     the visitor's browser may reuse the answer for 60 seconds
//   Netlify-CDN-Cache-Control: public, s-maxage=60, stale-while-revalidate=60, durable
//     Netlify's CDN keeps one shared copy for 60 seconds, and for 60 more
//     seconds answers instantly with that copy while it fetches a fresh one
//     in the background. "durable" shares the copy across all of Netlify's
//     edge locations.
//
// The point: most visitors are answered by the CDN and never wake the API
// function at all, so they never wait for a cold start. The price: an
// admin change (price, fee) reaches the website within about two minutes.
// Locally there is no CDN and the second header does nothing.

import type { RequestHandler } from "express";

export const publicCache: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "public, max-age=60");
  res.set("Netlify-CDN-Cache-Control", "public, s-maxage=60, stale-while-revalidate=60, durable");
  next();
};
