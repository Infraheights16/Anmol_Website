// Indian mobile numbers: one cleaner and one check, shared by every model
// that stores a phone (Enquiry, Order).

import validator from "validator";
import { ErrorCode } from "../../../shared";

// Accepts what people actually type - "98765 43210", "+91-98765-43210",
// "09876543210" - and returns one clean format: "9876543210".
export function normalisePhone(value: unknown): unknown {
  if (typeof value !== "string") return value;
  let digits = value.replace(/\D/g, ""); // keep digits only
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

// Ready-made schema field: sanitise first, then validate.
export const phoneField = {
  type: String,
  required: [true, ErrorCode.PHONE_REQUIRED] as [boolean, string],
  set: normalisePhone,
  validate: {
    validator: (v: string) => /^\d{10}$/.test(v) && validator.isMobilePhone(v, "en-IN"),
    message: ErrorCode.PHONE_INVALID,
  },
};
