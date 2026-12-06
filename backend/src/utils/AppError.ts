// An Error that carries an HTTP status and an ErrorCode, so a route can write
//   throw new AppError(404, ErrorCode.ORDER_NOT_FOUND);
//   throw new AppError(400, ErrorCode.OUT_OF_STOCK, { product: "ANMOL SIX" });
// and the error handler sends { error: { code, params } } with that status.
// No sentence for the visitor here: the frontend turns the code into words.

import type { ErrorCode, ErrorParams } from "../../../shared";

export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly params?: ErrorParams;

  constructor(status: number, code: ErrorCode, params?: ErrorParams) {
    super(code); // the code doubles as the message in server logs
    this.status = status;
    this.code = code;
    this.params = params;
  }
}
