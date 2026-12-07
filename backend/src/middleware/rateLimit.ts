// Rate limiting (Day 10), using the express-rate-limit package instead of
// a hand-built Redis limiter. It counts requests per IP in the server's
// memory - fine for one server; it resets when the server restarts.

import { rateLimit } from "express-rate-limit";
import { ErrorCode, type ApiErrorBody } from "../../../shared";

interface LimiterOptions {
  windowMinutes: number;
  max: number;
  code: ErrorCode;
  skipSuccessfulRequests?: boolean;
}

// Builds a limiter that answers in our usual { error: { code } } shape.
function limiter({ windowMinutes, max, code, skipSuccessfulRequests = false }: LimiterOptions) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    skipSuccessfulRequests,
    standardHeaders: "draft-8", // sends RateLimit headers so clients know the limit
    legacyHeaders: false,
    handler: (_req, res) => {
      const body: ApiErrorBody = { error: { code, params: { minutes: windowMinutes } } };
      res.status(429).json(body); // 429 Too Many Requests
    },
  });
}

// Contact form: 5 messages per IP per 15 minutes. A real customer never
// needs more; a spam script hits the wall immediately.
export const contactLimiter = limiter({ windowMinutes: 15, max: 5, code: ErrorCode.TOO_MANY_MESSAGES });

// Placing orders: 10 per IP per 15 minutes. Generous for a family
// ordering a few times; stops a script flooding the shop with fake orders.
export const orderLimiter = limiter({ windowMinutes: 15, max: 10, code: ErrorCode.TOO_MANY_ORDERS });

// Customer sign-in with Google: 20 per IP per 15 minutes. Each one makes
// the server check a token with Google, so a script shouldn't spam it.
export const signInLimiter = limiter({ windowMinutes: 15, max: 20, code: ErrorCode.TOO_MANY_SIGN_IN_ATTEMPTS });

// Admin login: 5 WRONG passwords per IP per 15 minutes. Successful logins
// don't count, so the owner is never locked out for logging in often.
// Without this, a script could try thousands of passwords a minute.
export const loginLimiter = limiter({
  windowMinutes: 15,
  max: 5,
  skipSuccessfulRequests: true,
  code: ErrorCode.TOO_MANY_LOGIN_ATTEMPTS,
});
