// Runs when no route matched. Returns JSON (not Express's default HTML
// page) because every caller of this API expects JSON.

import type { Request, Response } from "express";
import { ErrorCode, type ApiErrorBody } from "../../../shared";

export function notFound(req: Request, res: Response): void {
  const body: ApiErrorBody = {
    error: { code: ErrorCode.ROUTE_NOT_FOUND, params: { method: req.method, path: req.originalUrl } },
  };
  res.status(404).json(body);
}
