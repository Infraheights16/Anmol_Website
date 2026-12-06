// Business rules for orders, in ONE place. The server uses these to
// calculate every order total; the frontend shows the same numbers
// (frontend/src/config/shop.ts) but the server's answer is the one saved.
//
// ALL VALUES ARE PLACEHOLDERS until the client confirms them.
// (Phase 2 of the v2 plan moves these into a `settings` collection the
// admin can edit.)

import { PAYMENT_METHODS, SLOTS } from "../../../shared";

// Pincodes we deliver to, and the city each one is in. Checkout fills the
// City box from this as soon as a customer types a pincode on the list.
// To add an area: "313002": "Udaipur". null = deliver to every valid
// pincode (then the city isn't filled in automatically).
export const SERVICEABLE_AREAS: Record<string, string> | null = {
  "313001": "Udaipur",
};

// Just the pincodes (used by the delivery check and the Order schema).
export const SERVICEABLE_PINCODES: string[] | null = SERVICEABLE_AREAS ? Object.keys(SERVICEABLE_AREAS) : null;

// Delivery fee in whole rupees, and the subtotal that makes Standard free.
export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 400;

// "standard": free at or above FREE_DELIVERY_ABOVE, else DELIVERY_FEE.
// "express":  always DELIVERY_FEE.
export const ENABLED_SLOTS = SLOTS;

// v1 is cash on delivery only. Online payment is a later phase.
export const ENABLED_PAYMENT_METHODS = PAYMENT_METHODS;

// Most packs of one kind in a single order (stops typos like 200).
export const MAX_QTY_PER_PACK = 20;
