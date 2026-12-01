// Business rules for orders, in ONE place. The server uses these to
// calculate every order total; the frontend shows the same numbers
// (frontend/src/config/shop.js) but the server's answer is the one saved.
//
// ALL VALUES ARE PLACEHOLDERS until the client confirms them
// (ANMOL_Backend_Requirements_Information_Checklist, sections 1 and 3).

// Pincodes we deliver to, and the city each one is in. Checkout fills the
// City box from this as soon as a customer types a pincode on the list.
// To add an area: "313002": "Udaipur". null = deliver to every valid
// pincode (then the city isn't filled in automatically).
const SERVICEABLE_AREAS = {
  "313001": "Udaipur",
};

module.exports = {
  // Delivery fee in whole rupees, and the subtotal that makes Standard free.
  DELIVERY_FEE: 40,
  FREE_DELIVERY_ABOVE: 400,

  // "standard": free at or above FREE_DELIVERY_ABOVE, else DELIVERY_FEE.
  // "express":  always DELIVERY_FEE.
  SLOTS: ["standard", "express"],

  // v1 is cash on delivery only. Online payment is phase 2.
  PAYMENT_METHODS: ["cod"],

  // Most packs of one kind in a single order (stops typos like 200).
  MAX_QTY_PER_PACK: 20,

  SERVICEABLE_AREAS,
  // Just the pincodes (used by the delivery check and the Order schema).
  SERVICEABLE_PINCODES: SERVICEABLE_AREAS ? Object.keys(SERVICEABLE_AREAS) : null,
};
