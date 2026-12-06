// Fixed lists of values that the backend and the frontend must agree on.
//
// Each one is a plain object "as const" plus a type with the same name:
//
//   OrderStatus.Confirmed      -> the value "confirmed" (use this in code)
//   let s: OrderStatus         -> only one of the six values compiles
//
// Why not TypeScript's `enum` keyword? A const object does the same job,
// but it is plain JavaScript (nothing extra is generated), and a string
// that arrives from JSON or MongoDB can be checked with isOneOf() below.
// A real `enum` would refuse a plain "confirmed" string from the database.

/** The list of values of a const object, typed. */
const valuesOf = <T extends Record<string, string>>(o: T) => Object.values(o) as T[keyof T][];

/** True when `value` is one of `list` (and narrows its type). */
export function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

// ---- Orders ----

export const OrderStatus = {
  New: "new",
  Confirmed: "confirmed",
  Packed: "packed",
  OutForDelivery: "out_for_delivery",
  Delivered: "delivered",
  Cancelled: "cancelled",
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];
export const ORDER_STATUSES = valuesOf(OrderStatus);

export const Slot = {
  Standard: "standard",
  Express: "express",
} as const;
export type Slot = (typeof Slot)[keyof typeof Slot];
export const SLOTS = valuesOf(Slot);

export const PaymentMethod = {
  CashOnDelivery: "cod",
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];
export const PAYMENT_METHODS = valuesOf(PaymentMethod);

// ---- Contact form enquiries ----

export const EnquiryStatus = {
  New: "new",
  Replied: "replied",
  Closed: "closed",
} as const;
export type EnquiryStatus = (typeof EnquiryStatus)[keyof typeof EnquiryStatus];
export const ENQUIRY_STATUSES = valuesOf(EnquiryStatus);

// Stored as these short codes. The words the visitor sees ("Bulk / Retail
// Order") live only in the frontend's messages file, so the wording can
// change (or be translated) without touching saved enquiries.
export const EnquirySubject = {
  General: "general",
  BulkOrder: "bulk_order",
  Partnership: "partnership",
  Feedback: "feedback",
  Other: "other",
} as const;
export type EnquirySubject = (typeof EnquirySubject)[keyof typeof EnquirySubject];
export const ENQUIRY_SUBJECTS = valuesOf(EnquirySubject);
