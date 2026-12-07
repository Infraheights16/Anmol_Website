// Guards every /api/admin/* route except login (Day 9's "protect"
// middleware). The login token travels in an httpOnly cookie, not in an
// Authorization header, so JavaScript on the page can never read or steal it.

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ErrorCode, type ApiErrorBody } from "../../../shared";
import { JWT_SECRET } from "../config/env";
import { AUTH_COOKIE } from "../config/auth";
import { adminRepository } from "../repositories/adminRepository";

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token: unknown = req.cookies?.[AUTH_COOKIE];
  if (typeof token !== "string" || !token) return unauthorised(res);

  let payload: jwt.JwtPayload;
  try {
    // Checks the signature AND the expiry. A token someone edited by hand
    // fails here, because they don't know JWT_SECRET.
    const decoded = jwt.verify(token, JWT_SECRET);
    // A customer's token is signed with the same secret: never accept it here.
    if (typeof decoded === "string" || decoded.role === "customer") return unauthorised(res);
    payload = decoded;
  } catch {
    return unauthorised(res);
  }

  // The token is valid, but does the admin still exist, and was it issued
  // after the last password change? (iat = "issued at", in seconds.)
  const admin = payload.sub ? await adminRepository.findById(payload.sub) : null;
  if (!admin || (payload.iat ?? 0) * 1000 < admin.passwordChangedAt.getTime() - 1000) {
    return unauthorised(res);
  }

  req.admin = admin;
  next();
}

function unauthorised(res: Response): void {
  const body: ApiErrorBody = { error: { code: ErrorCode.SESSION_EXPIRED } };
  res.status(401).json(body);
}
