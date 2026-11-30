// Delivery rules SHOWN on the Cart and Checkout pages.
//
// The server has the same numbers in backend/src/config/shop.js and
// calculates the real total itself - if these ever disagree, the server's
// total is what gets saved and shown on the confirmation page.
// Change both files together. PLACEHOLDERS until the client confirms.

export const DELIVERY_FEE = 40;
export const FREE_DELIVERY_ABOVE = 400;

// Same rule as the server's deliveryFeeFor()
export function deliveryFeeFor(subtotal, slot = "standard") {
  if (subtotal <= 0) return 0;
  if (slot === "express") return DELIVERY_FEE;
  return subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

// Business phone used on order pages (placeholder until the client confirms).
export const ORDER_PHONE = "+91 98765 43210";
export const ORDER_PHONE_HREF = "tel:+919876543210";
