// Delivery rules SHOWN on the Cart and Checkout pages.
//
// The server has the same numbers in backend/src/config/shop.ts and
// calculates the real total itself - if these ever disagree, the server's
// total is what gets saved and shown on the confirmation page.
// Change both files together. PLACEHOLDERS until the client confirms.

import { Slot } from "@shared";

export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 400;

// Same rule as the server's deliveryFeeFor()
export function deliveryFeeFor(subtotal: number, slot: Slot = Slot.Standard): number {
  if (subtotal <= 0) return 0;
  if (slot === Slot.Express) return DELIVERY_FEE;
  return subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

// ---- Contact details: change them HERE only ----
// Every page (navbar, footer, contact, cart, checkout, order placed) reads
// these. PLACEHOLDERS until the client confirms.
const PHONE_DIGITS = "9876543210"; // 10-digit mobile, no +91, no spaces

export const ORDER_PHONE = `+91 ${PHONE_DIGITS.slice(0, 5)} ${PHONE_DIGITS.slice(5)}`; // "+91 98765 43210"
export const ORDER_PHONE_HREF = `tel:+91${PHONE_DIGITS}`;
export const WHATSAPP_HREF = `https://wa.me/91${PHONE_DIGITS}`;

export const BUSINESS_EMAIL = "hello@anmoleggs.com";
export const BUSINESS_EMAIL_HREF = `mailto:${BUSINESS_EMAIL}`;
