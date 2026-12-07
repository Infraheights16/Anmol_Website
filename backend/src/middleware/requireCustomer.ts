// Who is the signed-in customer? Reads the customer cookie (set by
// POST /api/auth/google). Two versions:
//   requireCustomer  -> 401 SIGN_IN_REQUIRED if nobody is signed in
//   loadCustomer     -> sets req.customer if someone is, never refuses

import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ErrorCode, type ApiErrorBody } from "../../../shared";
import { CUSTOMER_COOKIE } from "../config/auth";
import { JWT_SECRET } from "../config/env";
import type { CustomerDoc } from "../models/Customer";
import { customerRepository } from "../repositories/customerRepository";

async function customerFromCookie(req: Request): Promise<CustomerDoc | null> {
  const token: unknown = req.cookies?.[CUSTOMER_COOKIE];
  if (typeof token !== "string" || !token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    // role: an admin token signed with the same secret must not pass as a customer.
    if (typeof payload === "string" || payload.role !== "customer" || !payload.sub) return null;
    return await customerRepository.findById(payload.sub);
  } catch {
    return null;
  }
}

export async function requireCustomer(req: Request, res: Response, next: NextFunction): Promise<void> {
  const customer = await customerFromCookie(req);
  if (!customer) {
    const body: ApiErrorBody = { error: { code: ErrorCode.SIGN_IN_REQUIRED } };
    res.status(401).json(body);
    return;
  }
  req.customer = customer;
  next();
}

export async function loadCustomer(req: Request, _res: Response, next: NextFunction): Promise<void> {
  req.customer = (await customerFromCookie(req)) ?? undefined;
  next();
}
