// Rate limiting (Day 10), using the express-rate-limit package instead of
// a hand-built Redis limiter. It counts requests per IP in the server's
// memory - fine for one server; it resets when the server restarts.

const { rateLimit } = require("express-rate-limit");

// Builds a limiter that answers in our usual { error: { message } } shape.
function limiter({ windowMinutes, max, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    skipSuccessfulRequests,
    standardHeaders: "draft-8", // sends RateLimit headers so clients know the limit
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ error: { message } }); // 429 Too Many Requests
    },
  });
}

// Contact form: 5 messages per IP per 15 minutes. A real customer never
// needs more; a spam script hits the wall immediately.
const contactLimiter = limiter({
  windowMinutes: 15,
  max: 5,
  message: "Too many messages from your network. Please try again in 15 minutes, or call us.",
});

// Placing orders: 10 per IP per 15 minutes. Generous for a family
// ordering a few times; stops a script flooding the shop with fake orders.
const orderLimiter = limiter({
  windowMinutes: 15,
  max: 10,
  message: "Too many orders from your network. Please try again in a few minutes, or call us.",
});

// Admin login: 5 WRONG passwords per IP per 15 minutes. Successful logins
// don't count, so the owner is never locked out for logging in often.
// Without this, a script could try thousands of passwords a minute.
const loginLimiter = limiter({
  windowMinutes: 15,
  max: 5,
  skipSuccessfulRequests: true,
  message: "Too many wrong tries. The login is paused for 15 minutes.",
});

module.exports = { contactLimiter, orderLimiter, loginLimiter };
