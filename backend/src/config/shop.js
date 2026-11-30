// Business rules for orders, in ONE place. The server uses these to
// calculate every order total; the frontend shows the same numbers
// (frontend/src/config/shop.js) but the server's answer is the one saved.
//
// ALL VALUES ARE PLACEHOLDERS until the client confirms them
// (ANMOL_Backend_Requirements_Information_Checklist, sections 1 and 3).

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

  // Pincodes we deliver to. null = accept any valid Indian pincode.
  // When the client sends their list, put it here, e.g. ["313001", "313002"].
  SERVICEABLE_PINCODES: ["313001"],
};
