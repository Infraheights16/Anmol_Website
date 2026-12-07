// Customer sign-in with Google.
//
//   POST /api/auth/google  { credential }  -> sets the customer cookie, { customer }
//   GET  /api/auth/me                       -> { customer } (null when signed out)
//   POST /api/auth/logout                   -> clears the cookie
//
// The admin has its own login (/api/admin/login, password) and its own
// cookie; the two never mix.

import { Router } from "express";
import jwt from "jsonwebtoken";
import { CUSTOMER_COOKIE, CUSTOMER_SESSION_DAYS, customerCookieOptions } from "../config/auth";
import { JWT_SECRET } from "../config/env";
import { signInLimiter } from "../middleware/rateLimit";
import { loadCustomer } from "../middleware/requireCustomer";
import { customerRepository } from "../repositories/customerRepository";
import { orderRepository } from "../repositories/orderRepository";
import { verifyGoogleCredential } from "../services/googleAuth";

export const authRoutes = Router();

// Who is signed in is private and changes: never cache these answers.
authRoutes.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

authRoutes.post("/google", signInLimiter, async (req, res) => {
  // 1. Google says who it is (throws 401/403 if the token isn't genuine).
  const profile = await verifyGoogleCredential(req.body?.credential);

  // 2. Find or create the customer.
  const { customer, isNew } = await customerRepository.upsertFromGoogle(profile);

  // 3. Orders placed earlier as a guest with this same (verified) email
  //    now show in their My Orders.
  const linked = await orderRepository.linkGuestOrders(customer.email, customer._id);

  // 4. Our own login token in an httpOnly cookie (page scripts can't read
  //    it). role: "customer" so it can never pass as an admin token.
  const token = jwt.sign({ sub: String(customer._id), role: "customer" }, JWT_SECRET, {
    expiresIn: `${CUSTOMER_SESSION_DAYS}d`,
  });
  res.cookie(CUSTOMER_COOKIE, token, customerCookieOptions);

  res.json({ customer, isNew, linkedOrders: linked });
});

// Every page asks this on load. "Nobody" is a normal answer for a shop
// (most visitors aren't signed in), so it's 200 with null, not a 401 error.
authRoutes.get("/me", loadCustomer, (req, res) => {
  res.json({ customer: req.customer ?? null });
});

authRoutes.post("/logout", (_req, res) => {
  const { maxAge: _maxAge, ...opts } = customerCookieOptions;
  res.clearCookie(CUSTOMER_COOKIE, opts);
  res.json({ ok: true });
});
