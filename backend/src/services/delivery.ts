// "Do we deliver to this pincode?" - ONE rule, used both by the Order
// schema (when an order is placed) and by GET /api/delivery/:pincode (the
// instant check on checkout). Two copies of this rule would drift apart.
// The list of pincodes is a setting the owner edits (services/settings.ts).

import validator from "validator";
import { ErrorCode } from "../../../shared";
import { getSettings } from "./settings";

export const isValidPincode = (pin: unknown): boolean =>
  typeof pin === "string" && validator.isPostalCode(pin, "IN");

export async function isServiceable(pin: string): Promise<boolean> {
  const { serviceableAreas } = await getSettings();
  return serviceableAreas.some((a) => a.pincode === pin);
}

export interface PincodeCheck {
  pincode: string;
  valid: boolean;
  deliverable: boolean;
  /** e.g. "Udaipur", for the checkout City box. */
  city: string | null;
  /** Why it isn't deliverable; null when it is. The frontend words it. */
  code: ErrorCode | null;
  /** With PINCODE_NOT_SERVICEABLE: the pincodes we do cover (if few). */
  params?: { pincodes: string[] };
}

/** checkPincode("313001") -> { valid, deliverable, city, code } */
export async function checkPincode(raw: unknown): Promise<PincodeCheck> {
  const pincode = String(raw ?? "").trim();
  if (!isValidPincode(pincode)) {
    return { pincode, valid: false, deliverable: false, city: null, code: ErrorCode.PINCODE_INVALID };
  }
  const { serviceableAreas } = await getSettings();
  const area = serviceableAreas.find((a) => a.pincode === pincode);
  if (!area) {
    // With a short list the message can name the areas; a long one would be a wall of numbers.
    const list = serviceableAreas.map((a) => a.pincode);
    return {
      pincode,
      valid: true,
      deliverable: false,
      city: null,
      code: ErrorCode.PINCODE_NOT_SERVICEABLE,
      params: { pincodes: list.length <= 5 ? list : [] },
    };
  }
  return { pincode, valid: true, deliverable: true, city: area.city, code: null };
}
