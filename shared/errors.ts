// Every error the API can answer with, as a CODE. The server never sends a
// sentence for people to read: it says WHAT went wrong, and the frontend
// decides HOW to say it (frontend/src/messages/en.ts). That keeps wording,
// tone and any future Hindi translation in one place: the frontend.
//
// Error response shape (always):
//   { "error": { "code": "OUT_OF_STOCK", "params": { "product": "ANMOL SIX" } } }
// Form errors add one code per field:
//   { "error": { "code": "VALIDATION_FAILED",
//                "details": { "customer.phone": "PHONE_INVALID" } } }

export const ErrorCode = {
  // ---- Request / server ----
  INVALID_JSON: "INVALID_JSON",
  BODY_TOO_LARGE: "BODY_TOO_LARGE",
  INVALID_ID: "INVALID_ID",
  ROUTE_NOT_FOUND: "ROUTE_NOT_FOUND",
  SERVER_ERROR: "SERVER_ERROR",
  DB_UNAVAILABLE: "DB_UNAVAILABLE",
  NETWORK_ERROR: "NETWORK_ERROR", // made by the frontend: no answer at all

  // ---- Too many requests (rate limits) ----
  TOO_MANY_MESSAGES: "TOO_MANY_MESSAGES",
  TOO_MANY_ORDERS: "TOO_MANY_ORDERS",
  TOO_MANY_LOGIN_ATTEMPTS: "TOO_MANY_LOGIN_ATTEMPTS",

  // ---- Forms: the whole form, then one code per field in `details` ----
  VALIDATION_FAILED: "VALIDATION_FAILED",
  FIELD_INVALID: "FIELD_INVALID", // a field failed a check with no code of its own
  NAME_REQUIRED: "NAME_REQUIRED",
  NAME_TOO_SHORT: "NAME_TOO_SHORT",
  NAME_TOO_LONG: "NAME_TOO_LONG",
  PHONE_REQUIRED: "PHONE_REQUIRED",
  PHONE_INVALID: "PHONE_INVALID",
  EMAIL_REQUIRED: "EMAIL_REQUIRED",
  EMAIL_INVALID: "EMAIL_INVALID",
  EMAIL_TOO_LONG: "EMAIL_TOO_LONG",
  SUBJECT_REQUIRED: "SUBJECT_REQUIRED",
  SUBJECT_INVALID: "SUBJECT_INVALID",
  MESSAGE_REQUIRED: "MESSAGE_REQUIRED",
  MESSAGE_TOO_SHORT: "MESSAGE_TOO_SHORT",
  MESSAGE_TOO_LONG: "MESSAGE_TOO_LONG",
  ADDRESS_REQUIRED: "ADDRESS_REQUIRED",
  ADDRESS_TOO_SHORT: "ADDRESS_TOO_SHORT",
  ADDRESS_TOO_LONG: "ADDRESS_TOO_LONG",
  LANDMARK_TOO_LONG: "LANDMARK_TOO_LONG",
  CITY_REQUIRED: "CITY_REQUIRED",
  CITY_TOO_SHORT: "CITY_TOO_SHORT",
  CITY_TOO_LONG: "CITY_TOO_LONG",
  PINCODE_REQUIRED: "PINCODE_REQUIRED",
  PINCODE_INVALID: "PINCODE_INVALID",
  PINCODE_NOT_SERVICEABLE: "PINCODE_NOT_SERVICEABLE",
  SLOT_INVALID: "SLOT_INVALID",
  PAYMENT_METHOD_INVALID: "PAYMENT_METHOD_INVALID",
  NOTE_TOO_LONG: "NOTE_TOO_LONG",
  PRICE_INVALID: "PRICE_INVALID",
  MRP_INVALID: "MRP_INVALID",
  MRP_BELOW_PRICE: "MRP_BELOW_PRICE",

  // ---- Cart / checkout ----
  CART_EMPTY: "CART_EMPTY",
  CART_ITEM_UNKNOWN: "CART_ITEM_UNKNOWN",
  QUANTITY_INVALID: "QUANTITY_INVALID",
  QUANTITY_TOO_HIGH: "QUANTITY_TOO_HIGH", // params: { product, max }
  PRODUCT_UNAVAILABLE: "PRODUCT_UNAVAILABLE",
  OUT_OF_STOCK: "OUT_OF_STOCK", // params: { product }

  // ---- Not found ----
  PRODUCT_NOT_FOUND: "PRODUCT_NOT_FOUND",
  ORDER_NOT_FOUND: "ORDER_NOT_FOUND",
  ENQUIRY_NOT_FOUND: "ENQUIRY_NOT_FOUND",

  // ---- Admin ----
  LOGIN_FIELDS_REQUIRED: "LOGIN_FIELDS_REQUIRED",
  LOGIN_WRONG: "LOGIN_WRONG",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  UNKNOWN_STATUS: "UNKNOWN_STATUS",
  STATUS_MOVE_NOT_ALLOWED: "STATUS_MOVE_NOT_ALLOWED", // params: { from, to }
  CANCEL_REASON_REQUIRED: "CANCEL_REASON_REQUIRED",
  ORDER_CHANGED_MEANWHILE: "ORDER_CHANGED_MEANWHILE",

  // ---- Admin: Settings page (one code per field in `details`) ----
  DELIVERY_FEE_INVALID: "DELIVERY_FEE_INVALID",
  EXPRESS_FEE_INVALID: "EXPRESS_FEE_INVALID",
  FREE_DELIVERY_INVALID: "FREE_DELIVERY_INVALID",
  MAX_QTY_INVALID: "MAX_QTY_INVALID",
  AREAS_REQUIRED: "AREAS_REQUIRED",
  AREA_PINCODE_INVALID: "AREA_PINCODE_INVALID",
  AREA_PINCODE_DUPLICATE: "AREA_PINCODE_DUPLICATE",
  AREA_CITY_REQUIRED: "AREA_CITY_REQUIRED",
  SLOTS_REQUIRED: "SLOTS_REQUIRED",
  PAYMENT_METHODS_REQUIRED: "PAYMENT_METHODS_REQUIRED",
  ORDER_FLOW_INVALID: "ORDER_FLOW_INVALID",

  // ---- Customer sign-in (Google) ----
  SIGN_IN_REQUIRED: "SIGN_IN_REQUIRED",
  GOOGLE_SIGN_IN_FAILED: "GOOGLE_SIGN_IN_FAILED",
  GOOGLE_EMAIL_UNVERIFIED: "GOOGLE_EMAIL_UNVERIFIED",
  SIGN_IN_NOT_CONFIGURED: "SIGN_IN_NOT_CONFIGURED",
  TOO_MANY_SIGN_IN_ATTEMPTS: "TOO_MANY_SIGN_IN_ATTEMPTS",
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const isErrorCode = (v: unknown): v is ErrorCode =>
  typeof v === "string" && Object.prototype.hasOwnProperty.call(ErrorCode, v);

/** Extra values a message needs, e.g. { product: "ANMOL SIX", max: 20 }. */
export type ErrorParams = Record<string, string | number | string[]>;

/** The JSON body of every error response. */
export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    params?: ErrorParams;
    /** Only with VALIDATION_FAILED: field path -> what is wrong with it. */
    details?: Record<string, ErrorCode>;
  };
}
