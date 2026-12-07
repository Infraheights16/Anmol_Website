// Small helpers shared by the admin list routes: reading query strings.

import { ErrorCode, isOneOf } from "../../../../shared";
import type { Page } from "../../repositories/common";
import { AppError } from "../../utils/AppError";

export const PAGE_SIZE = 20;

// ?page=2 -> { page: 2, limit: 20, skip: 20 }. Junk or negative -> page 1.
export function pageParams(raw: unknown): Page & { page: number } {
  const page = Math.max(1, Math.floor(Number(raw)) || 1);
  return { page, limit: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE };
}

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));

// ?status=new -> "new"; missing or "all" -> null; anything else -> 400.
export function statusParam<S extends string>(raw: unknown, statuses: readonly S[]): S | null {
  const value = typeof raw === "string" ? raw : "";
  if (!value || value === "all") return null;
  if (!isOneOf(statuses, value)) throw new AppError(400, ErrorCode.UNKNOWN_STATUS);
  return value;
}

/** A query-string value as a plain string ("" if missing or repeated). */
export const textParam = (raw: unknown): string => (typeof raw === "string" ? raw : "");
