// Guards every /api/admin/* route except login (Day 9's "protect"
// middleware). The login token travels in an httpOnly cookie, not in an
// Authorization header, so JavaScript on the page can never read or steal it.

const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/env");
const { Admin } = require("../models/Admin");
const { AUTH_COOKIE } = require("../config/auth");

async function requireAdmin(req, res, next) {
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) return unauthorised(res);

  let payload;
  try {
    // Checks the signature AND the expiry. A token someone edited by hand
    // fails here, because they don't know JWT_SECRET.
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return unauthorised(res);
  }

  // The token is valid, but does the admin still exist, and was it issued
  // after the last password change? (iat = "issued at", in seconds.)
  const admin = await Admin.findById(payload.sub);
  if (!admin || payload.iat * 1000 < admin.passwordChangedAt.getTime() - 1000) {
    return unauthorised(res);
  }

  req.admin = admin;
  next();
}

function unauthorised(res) {
  res.status(401).json({ error: { message: "Please log in again" } });
}

module.exports = requireAdmin;
