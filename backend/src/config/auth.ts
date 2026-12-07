// Login cookie settings, shared by the login route and requireAdmin.

import type { CookieOptions } from "express";
import { NODE_ENV } from "./env";

export const AUTH_COOKIE = "anmol_admin";
export const SESSION_DAYS = 7; // stays logged in for a week (wireframe: Login)

// ---- Customers (Google sign-in) ----
// A different cookie from the admin's, so a customer login can never open
// the admin API and the two never overwrite each other.
export const CUSTOMER_COOKIE = "anmol_customer";
export const CUSTOMER_SESSION_DAYS = 30;

export const customerCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: NODE_ENV === "production",
  sameSite: "lax", // lax, not strict: still sent when a customer follows a link from an order email
  path: "/api", // checkout and My Orders both live under /api
  maxAge: CUSTOMER_SESSION_DAYS * 24 * 60 * 60 * 1000,
};

export const cookieOptions: CookieOptions = {
  httpOnly: true, // page JavaScript can't read it -> an XSS bug can't steal it
  secure: NODE_ENV === "production", // HTTPS only on the live site
  sameSite: "strict", // never sent when another website triggers the request (CSRF)
  path: "/api/admin", // only sent to admin routes, not with every image or page
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000, // milliseconds
};
