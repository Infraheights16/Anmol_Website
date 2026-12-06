// Central error handler (Day 5). Express recognises it by its FOUR
// arguments. In Express 5, an error thrown inside an async route lands
// here automatically - no try/catch needed in every route.
//
// Every error response has the same shape (shared/errors.ts):
//   { "error": { "code": "...", "params": { ... }, "details": { ... } } }

import type { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ErrorCode, isErrorCode, type ApiErrorBody, type ErrorParams } from "../../../shared";
import { AppError } from "../utils/AppError";

function send(res: Response, status: number, code: ErrorCode, extra: { params?: ErrorParams; details?: Record<string, ErrorCode> } = {}) {
  const body: ApiErrorBody = { error: { code, ...extra } };
  res.status(status).json(body);
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  // Errors body-parser raises carry a `type`.
  const type = (err as { type?: string } | null)?.type;
  if (type === "entity.parse.failed") return send(res, 400, ErrorCode.INVALID_JSON);
  if (type === "entity.too.large") return send(res, 413, ErrorCode.BODY_TOO_LARGE);

  // Mongoose schema validation failed. Our schemas use an ErrorCode as each
  // check's message, so `details` maps every bad field to its code:
  //   { "customer.phone": "PHONE_INVALID", "address.pincode": "PINCODE_REQUIRED" }
  if (err instanceof mongoose.Error.ValidationError) {
    const details: Record<string, ErrorCode> = {};
    for (const [field, e] of Object.entries(err.errors)) {
      details[field] = isErrorCode(e.message) ? e.message : ErrorCode.FIELD_INVALID;
    }
    return send(res, 400, ErrorCode.VALIDATION_FAILED, { details });
  }

  // An id in the URL that isn't a valid ObjectId, e.g. /api/admin/orders/abc
  if (err instanceof mongoose.Error.CastError) return send(res, 400, ErrorCode.INVALID_ID);

  // Errors we raised on purpose: throw new AppError(404, ErrorCode.ORDER_NOT_FOUND)
  // Any status, 503 included (e.g. SIGN_IN_NOT_CONFIGURED): we chose the code.
  if (err instanceof AppError) {
    return send(res, err.status, err.code, err.params ? { params: err.params } : {});
  }

  // Anything else is a bug or an outage: log it in full, but never send
  // the stack trace or internal message to the visitor.
  console.error("[error]", req.method, req.originalUrl, err);
  send(res, 500, ErrorCode.SERVER_ERROR);
}
