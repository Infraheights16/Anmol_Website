// Central error handler (Day 5). Express recognises it by its FOUR
// arguments. In Express 5, an error thrown inside an async route lands
// here automatically - no try/catch needed in every route.
//
// Every error response has the same shape:
//   { "error": { "message": "...", "details": { ... } } }

const mongoose = require("mongoose");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Malformed JSON in the request body
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Request body is not valid JSON" } });
  }

  // Body over the express.json() size limit
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: { message: "Request body is too large" } });
  }

  // Mongoose schema validation failed (required field missing, too long, etc.)
  if (err instanceof mongoose.Error.ValidationError) {
    const details = {};
    for (const [field, e] of Object.entries(err.errors)) details[field] = e.message;
    return res.status(400).json({ error: { message: "Validation failed", details } });
  }

  // An id in the URL that isn't a valid ObjectId, e.g. /api/orders/abc
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: { message: `Invalid ${err.path}` } });
  }

  // Errors we raised on purpose with a status, e.g. an HttpError(404, ...)
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: { message: err.message } });
  }

  // Anything else is a bug or an outage: log it in full, but never send
  // the stack trace or internal message to the visitor.
  console.error("[error]", err);
  res.status(500).json({ error: { message: "Something went wrong on our side" } });
}

module.exports = errorHandler;
