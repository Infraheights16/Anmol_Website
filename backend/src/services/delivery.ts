// "Do we deliver to this pincode?" - ONE function, used both by the Order
// schema (when an order is placed) and by GET /api/delivery/:pincode (the
// instant check on checkout). Two copies of this rule would drift apart.

import validator from "validator";
import { ErrorCode } from "../../../shared";
import { SERVICEABLE_AREAS, SERVICEABLE_PINCODES } from "../config/shop";

export const isValidPincode = (pin: unknown): boolean =>
  typeof pin === "string" && validator.isPostalCode(pin, "IN");

// No list (null) = we deliver to every valid pincode.
export const isServiceable = (pin: string): boolean => !SERVICEABLE_PINCODES || SERVICEABLE_PINCODES.includes(pin);

export interface PincodeCheck {
  pincode: string;
  valid: boolean;
  deliverable: boolean;
  /** e.g. "Udaipur" when we know it, for the checkout City box. */
  city: string | null;
  /** Why it isn't deliverable; null when it is. The frontend words it. */
  code: ErrorCode | null;
  /** With PINCODE_NOT_SERVICEABLE: the pincodes we do cover (if few). */
  params?: { pincodes: string[] };
}

/** checkPincode("313001") -> { valid, deliverable, city, code } */
export function checkPincode(raw: unknown): PincodeCheck {
  const pincode = String(raw ?? "").trim();
  if (!isValidPincode(pincode)) {
    return { pincode, valid: false, deliverable: false, city: null, code: ErrorCode.PINCODE_INVALID };
  }
  if (!isServiceable(pincode)) {
    // With a short list the message can name the areas; a long one would be a wall of numbers.
    const list = SERVICEABLE_PINCODES ?? [];
    return {
      pincode,
      valid: true,
      deliverable: false,
      city: null,
      code: ErrorCode.PINCODE_NOT_SERVICEABLE,
      params: { pincodes: list.length <= 5 ? list : [] },
    };
  }
  return { pincode, valid: true, deliverable: true, city: SERVICEABLE_AREAS?.[pincode] ?? null, code: null };
}
