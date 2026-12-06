// POST /api/admin/login   { email, password } -> sets the login cookie
// POST /api/admin/logout  clears it
// GET  /api/admin/me      who is logged in (401 if nobody)

import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ErrorCode } from "../../../../shared";
import { AUTH_COOKIE, SESSION_DAYS, cookieOptions } from "../../config/auth";
import { JWT_SECRET } from "../../config/env";
import { BCRYPT_ROUNDS } from "../../models/Admin";
import { loginLimiter } from "../../middleware/rateLimit";
import { requireAdmin } from "../../middleware/requireAdmin";
import { adminRepository } from "../../repositories/adminRepository";
import { AppError } from "../../utils/AppError";

export const authRoutes = Router();

// A hash compared against when the email doesn't exist. Without it, "no
// such email" answers in 1ms and "wrong password" in 250ms, and an
// attacker could time the replies to learn which emails exist.
// Made on the FIRST login attempt, not when the server starts: hashing
// takes ~250ms, and every cold start of the Netlify Function would pay it.
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= bcrypt.hash(`no-such-admin-${Math.random()}`, BCRYPT_ROUNDS));

authRoutes.post("/login", loginLimiter, async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!email || !password) throw new AppError(400, ErrorCode.LOGIN_FIELDS_REQUIRED);

  const admin = await adminRepository.findByEmailForLogin(email);
  const ok = admin
    ? await admin.checkPassword(password)
    : await bcrypt.compare(password, await getDummyHash()); // same time either way

  // One code for both cases, so nobody learns which emails exist.
  if (!admin || !ok) throw new AppError(401, ErrorCode.LOGIN_WRONG);

  // sub = "subject", the standard JWT field for "who this token is about".
  const token = jwt.sign({ sub: admin.id as string }, JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` });
  res.cookie(AUTH_COOKIE, token, cookieOptions);

  await adminRepository.recordLogin(admin);
  res.json({ admin });
});

authRoutes.post("/logout", (_req, res) => {
  // Must use the same path/options it was set with, or the browser keeps it.
  const { maxAge: _maxAge, ...opts } = cookieOptions;
  res.clearCookie(AUTH_COOKIE, opts);
  res.json({ ok: true });
});

authRoutes.get("/me", requireAdmin, (req, res) => {
  // seenIp: the IP the server thinks you have. Used once at deploy to
  // check TRUST_PROXY_HOPS (it should be your own public IP).
  res.json({ admin: req.admin, seenIp: req.ip });
});
