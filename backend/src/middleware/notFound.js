// Runs when no route matched. Returns JSON (not Express's default HTML
// page) because every client of this API expects JSON.

function notFound(req, res) {
  res.status(404).json({
    error: { message: `Not found: ${req.method} ${req.originalUrl}` },
  });
}

module.exports = notFound;
