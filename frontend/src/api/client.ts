// One place that talks to the backend. Every call goes to /api/... on the
// same origin: Vite forwards it to Express in development, Netlify does in
// production.
//
// The backend answers errors with CODES ({ error: { code, params, details } }).
// ApiError turns them into words here (messages/en.ts), so pages can keep
// showing err.message and err.details[field] without knowing about codes.

import { ErrorCode, type ApiErrorBody, type ErrorParams } from "@shared";
import { errorText } from "../messages/en";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly params: ErrorParams;
  /** Only for form errors: field path ("customer.phone") -> words to show under it. */
  readonly details?: Record<string, string>;

  constructor(status: number, code: ErrorCode, params: ErrorParams = {}, detailCodes?: Record<string, ErrorCode>) {
    super(errorText(code, params));
    this.status = status;
    this.code = code;
    this.params = params;
    if (detailCodes) {
      this.details = Object.fromEntries(Object.entries(detailCodes).map(([field, c]) => [field, errorText(c)]));
    }
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    // fetch only throws when the request never got a response at all.
    throw new ApiError(0, ErrorCode.NETWORK_ERROR);
  }

  // The backend always answers with JSON, but a proxy error page may not.
  const data: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const error = (data as Partial<ApiErrorBody> | null)?.error;
    throw new ApiError(res.status, error?.code ?? ErrorCode.SERVER_ERROR, error?.params, error?.details);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body: JSON.stringify(body ?? {}) }),
};
