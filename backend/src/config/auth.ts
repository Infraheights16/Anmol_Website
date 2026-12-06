// Login cookie settings, shared by the login route and requireAdmin.

import type { CookieOptions } from "express";
import { NODE_ENV } from "./env";

export const AUTH_COOKIE = "anmol_admin";
export const SESSION_DAYS = 7; // stays logged in for a week (wireframe: Login)

export const cookieOptions: CookieOptions = {
  httpOnly: true, // page JavaScript can't read it -> an XSS bug can't steal it
  secure: NODE_ENV === "production", // HTTPS only on the live site
  sameSite: "strict", // never sent when another website triggers the request (CSRF)
  path: "/api/admin", // only sent to admin routes, not with every image or page
  maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000, // milliseconds
};
