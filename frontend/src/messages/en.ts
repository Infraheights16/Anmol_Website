// Every sentence the website shows for something the SERVER reports.
//
// The backend only sends codes (shared/errors.ts, shared/enums.ts); this
// file decides the words. To change wording, edit it here. To add Hindi
// later, copy this file to hi.ts and translate the right-hand sides.
//
// The `Record<ErrorCode, ...>` types make TypeScript refuse to build if a
// code has no message, so a new code can never reach a customer as
// "OUT_OF_STOCK".

import {
  EnquiryStatus,
  EnquirySubject,
  ErrorCode,
  OrderStatus,
  Slot,
  type ErrorParams,
} from "@shared";

type Message = string | ((p: ErrorParams) => string);

const list = (v: unknown) => (Array.isArray(v) ? v.join(", ") : String(v ?? ""));

export const ERROR_MESSAGES: Record<ErrorCode, Message> = {
  // ---- Request / server ----
  [ErrorCode.INVALID_JSON]: "Something went wrong sending the form. Please try again.",
  [ErrorCode.BODY_TOO_LARGE]: "That is too much text to send. Please shorten it.",
  [ErrorCode.INVALID_ID]: "That link doesn't look right.",
  [ErrorCode.ROUTE_NOT_FOUND]: "Something went wrong. Please try again.",
  [ErrorCode.SERVER_ERROR]: "Something went wrong on our side. Please try again.",
  [ErrorCode.DB_UNAVAILABLE]: "We can't reach our database right now. Please try again shortly.",
  [ErrorCode.NETWORK_ERROR]: "Can't reach the server. Check your internet connection.",

  // ---- Rate limits ----
  [ErrorCode.TOO_MANY_MESSAGES]: (p) =>
    `Too many messages from your network. Please try again in ${p.minutes ?? 15} minutes, or call us.`,
  [ErrorCode.TOO_MANY_ORDERS]: "Too many orders from your network. Please try again in a few minutes, or call us.",
  [ErrorCode.TOO_MANY_LOGIN_ATTEMPTS]: (p) => `Too many wrong tries. The login is paused for ${p.minutes ?? 15} minutes.`,

  // ---- Forms ----
  [ErrorCode.VALIDATION_FAILED]: "Please check the highlighted fields.",
  [ErrorCode.FIELD_INVALID]: "Please check this field.",
  [ErrorCode.NAME_REQUIRED]: "Please enter your name",
  [ErrorCode.NAME_TOO_SHORT]: "Name is too short",
  [ErrorCode.NAME_TOO_LONG]: "Name is too long",
  [ErrorCode.PHONE_REQUIRED]: "Please enter your phone number",
  [ErrorCode.PHONE_INVALID]: "Please enter a valid 10-digit mobile number",
  [ErrorCode.EMAIL_REQUIRED]: "Please enter your email",
  [ErrorCode.EMAIL_INVALID]: "Please enter a valid email address",
  [ErrorCode.EMAIL_TOO_LONG]: "Email is too long",
  [ErrorCode.SUBJECT_REQUIRED]: "Please choose a subject",
  [ErrorCode.SUBJECT_INVALID]: "Please choose a subject from the list",
  [ErrorCode.MESSAGE_REQUIRED]: "Please write a message",
  [ErrorCode.MESSAGE_TOO_SHORT]: "Message is too short",
  [ErrorCode.MESSAGE_TOO_LONG]: "Message is too long (2000 characters max)",
  [ErrorCode.ADDRESS_REQUIRED]: "Please enter your address",
  [ErrorCode.ADDRESS_TOO_SHORT]: "Please enter your full address",
  [ErrorCode.ADDRESS_TOO_LONG]: "Address is too long",
  [ErrorCode.LANDMARK_TOO_LONG]: "Landmark is too long",
  [ErrorCode.CITY_REQUIRED]: "Please enter your city",
  [ErrorCode.CITY_TOO_SHORT]: "City name is too short",
  [ErrorCode.CITY_TOO_LONG]: "City name is too long",
  [ErrorCode.PINCODE_REQUIRED]: "Please enter your pincode",
  [ErrorCode.PINCODE_INVALID]: "Please enter a valid 6-digit pincode",
  [ErrorCode.PINCODE_NOT_SERVICEABLE]: (p) =>
    list(p.pincodes) ? `Sorry, we currently deliver only to ${list(p.pincodes)}` : "Sorry, we don't deliver to this pincode yet",
  [ErrorCode.SLOT_INVALID]: "Please choose a delivery slot",
  [ErrorCode.PAYMENT_METHOD_INVALID]: "Only cash on delivery is available right now",
  [ErrorCode.NOTE_TOO_LONG]: "The note is too long (300 characters max)",
  [ErrorCode.PRICE_INVALID]: "Enter a whole number of rupees, 0 or more",
  [ErrorCode.MRP_INVALID]: "Enter a whole number of rupees, 0 or more",
  [ErrorCode.MRP_BELOW_PRICE]: "MRP must be at least the price",

  // ---- Cart / checkout ----
  [ErrorCode.CART_EMPTY]: "Your cart is empty",
  [ErrorCode.CART_ITEM_UNKNOWN]: "Your cart has an item we don't recognise. Please refresh the cart.",
  [ErrorCode.QUANTITY_INVALID]: "Quantities must be whole numbers of 1 or more",
  [ErrorCode.QUANTITY_TOO_HIGH]: (p) =>
    `You can order at most ${p.max} of ${p.product} at once. For bulk orders, contact us.`,
  [ErrorCode.PRODUCT_UNAVAILABLE]: "One of the packs in your cart is no longer available. Please refresh the cart.",
  [ErrorCode.OUT_OF_STOCK]: (p) => `${p.product} is out of stock right now`,

  // ---- Not found ----
  [ErrorCode.PRODUCT_NOT_FOUND]: "We couldn't find that pack.",
  [ErrorCode.ORDER_NOT_FOUND]: "Order not found.",
  [ErrorCode.ENQUIRY_NOT_FOUND]: "Enquiry not found.",

  // ---- Admin ----
  [ErrorCode.LOGIN_FIELDS_REQUIRED]: "Please enter your email and password",
  [ErrorCode.LOGIN_WRONG]: "Email or password is wrong",
  [ErrorCode.SESSION_EXPIRED]: "Please log in again",
  [ErrorCode.UNKNOWN_STATUS]: "Unknown status.",
  [ErrorCode.STATUS_MOVE_NOT_ALLOWED]: (p) =>
    `Can't move an order from "${ORDER_STATUS_LABEL[p.from as OrderStatus] ?? p.from}" to "${ORDER_STATUS_LABEL[p.to as OrderStatus] ?? p.to}".`,
  [ErrorCode.CANCEL_REASON_REQUIRED]: "Please write why the order is cancelled.",
  [ErrorCode.ORDER_CHANGED_MEANWHILE]: "This order was just changed by someone else. Reload the page.",

  // ---- Admin: Settings page ----
  [ErrorCode.DELIVERY_FEE_INVALID]: "Enter a whole number of rupees, 0 or more",
  [ErrorCode.EXPRESS_FEE_INVALID]: "Enter a whole number of rupees, 0 or more",
  [ErrorCode.FREE_DELIVERY_INVALID]: "Enter a whole number of rupees, 0 or more",
  [ErrorCode.MAX_QTY_INVALID]: "Enter a whole number from 1 to 500",
  [ErrorCode.AREAS_REQUIRED]: "Add at least one pincode you deliver to",
  [ErrorCode.AREA_PINCODE_INVALID]: "Enter a valid 6-digit pincode",
  [ErrorCode.AREA_PINCODE_DUPLICATE]: "This pincode is already in the list",
  [ErrorCode.AREA_CITY_REQUIRED]: "Enter the city (2 to 60 letters)",
  [ErrorCode.SLOTS_REQUIRED]: "Keep at least one delivery slot switched on",
  [ErrorCode.PAYMENT_METHODS_REQUIRED]: "Keep at least one payment method switched on",
  [ErrorCode.ORDER_FLOW_INVALID]: "The order status flow is not valid",

  // ---- Customer sign-in ----
  [ErrorCode.SIGN_IN_REQUIRED]: "Please sign in with Google to continue.",
  [ErrorCode.GOOGLE_SIGN_IN_FAILED]: "Google sign-in didn't work. Please try again.",
  [ErrorCode.GOOGLE_EMAIL_UNVERIFIED]: "Your Google account's email isn't verified yet. Please verify it with Google, then try again.",
  [ErrorCode.SIGN_IN_NOT_CONFIGURED]: "Sign-in isn't available right now. Please call us to order.",
  [ErrorCode.TOO_MANY_SIGN_IN_ATTEMPTS]: (p) => `Too many sign-in attempts. Please try again in ${p.minutes ?? 15} minutes.`,
};

/** errorText("OUT_OF_STOCK", { product: "ANMOL SIX" }) -> "ANMOL SIX is out of stock right now" */
export function errorText(code: string, params: ErrorParams = {}): string {
  const message = ERROR_MESSAGES[code as ErrorCode] ?? ERROR_MESSAGES[ErrorCode.SERVER_ERROR];
  return typeof message === "function" ? message(params) : message;
}

// ---- Words for the shared enums ----

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  [OrderStatus.New]: "New",
  [OrderStatus.Confirmed]: "Confirmed",
  [OrderStatus.Packed]: "Packed",
  [OrderStatus.OutForDelivery]: "Out for delivery",
  [OrderStatus.Delivered]: "Delivered",
  [OrderStatus.Cancelled]: "Cancelled",
};

export const ENQUIRY_STATUS_LABEL: Record<EnquiryStatus, string> = {
  [EnquiryStatus.New]: "New",
  [EnquiryStatus.Replied]: "Replied",
  [EnquiryStatus.Closed]: "Closed",
};

// The Contact form's subject list, in the order it is shown.
export const ENQUIRY_SUBJECT_LABEL: Record<EnquirySubject, string> = {
  [EnquirySubject.General]: "General Enquiry",
  [EnquirySubject.BulkOrder]: "Bulk / Retail Order",
  [EnquirySubject.Partnership]: "Partnership / Distribution",
  [EnquirySubject.Feedback]: "Product Feedback",
  [EnquirySubject.Other]: "Something Else",
};

export const SLOT_LABEL: Record<Slot, string> = {
  [Slot.Standard]: "Standard delivery (2-3 working days)",
  [Slot.Express]: "Express delivery (next day, orders before 2 PM)",
};

// The order-confirmation page's wording. The PDF keeps SLOT_LABEL above,
// in plain characters that PDF's built-in fonts can print.
export const SLOT_SUMMARY: Record<Slot, string> = {
  [Slot.Standard]: "Standard delivery · 2–3 working days",
  [Slot.Express]: "Express delivery · next day (orders before 2 PM)",
};
