// An Error that carries an HTTP status, so a route can simply write
//   throw new HttpError(404, "Order not found");
// and the error handler sends the right status code and message.

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
