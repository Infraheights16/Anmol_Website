// POST /api/admin/login   { email, password } -> sets the login cookie
// POST /api/admin/logout  clears it
// GET  /api/admin/me      who is logged in (401 if nobody)

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../../config/env");
const { AUTH_COOKIE, SESSION_DAYS, cookieOptions } = require("../../config/auth");
const { Admin, BCRYPT_ROUNDS } = require("../../models/Admin");
const { loginLimiter } = require("../../middleware/rateLimit");
const requireAdmin = require("../../middleware/requireAdmin");
const HttpError = require("../../utils/HttpError");

const router = express.Router();

// A hash of a random string, compared against when the email doesn't exist.
// Without it, "no such email" answers in 1ms and "wrong password" in 250ms,
// and an attacker could time the replies to learn which emails exist.
const DUMMY_HASH = bcrypt.hashSync("no-such-admin-" + Math.random(), BCRYPT_ROUNDS);

const WRONG = "Email or password is wrong";

router.post("/login", loginLimiter, async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || !password) throw new HttpError(400, "Please enter your email and password");

  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const ok = admin
    ? await admin.checkPassword(password)
    : await bcrypt.compare(password, DUMMY_HASH); // same time either way

  // One message for both cases, so nobody learns which emails exist.
  if (!admin || !ok) throw new HttpError(401, WRONG);

  // sub = "subject", the standard JWT field for "who this token is about".
  const token = jwt.sign({ sub: admin.id }, JWT_SECRET, { expiresIn: `${SESSION_DAYS}d` });
  res.cookie(AUTH_COOKIE, token, cookieOptions);

  admin.lastLoginAt = new Date();
  await admin.save();

  res.json({ admin });
});

router.post("/logout", (req, res) => {
  // Must use the same path/options it was set with, or the browser keeps it.
  const { maxAge, ...opts } = cookieOptions; // eslint-disable-line no-unused-vars
  res.clearCookie(AUTH_COOKIE, opts);
  res.json({ message: "Logged out" });
});

router.get("/me", requireAdmin, (req, res) => {
  // seenIp: the IP the server thinks you have. Used once at deploy to
  // check TRUST_PROXY_HOPS (it should be your own public IP).
  res.json({ admin: req.admin, seenIp: req.ip });
});

module.exports = router;
