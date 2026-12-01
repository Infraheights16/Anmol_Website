// "Do we deliver to this pincode?" - ONE function, used both by the Order
// schema (when an order is placed) and by GET /api/delivery/:pincode (the
// instant check on checkout). Two copies of this rule would drift apart.

const validator = require("validator");
const shop = require("../config/shop");

const isValidPincode = (pin) => typeof pin === "string" && validator.isPostalCode(pin, "IN");

// No list (null) = we deliver to every valid pincode.
const isServiceable = (pin) =>
  !shop.SERVICEABLE_PINCODES || shop.SERVICEABLE_PINCODES.includes(pin);

// Customer-facing sentence for a pincode we don't cover. With a short list
// we can name the areas; with a long one that would be a wall of numbers.
function notServiceableMessage() {
  const list = shop.SERVICEABLE_PINCODES || [];
  return list.length > 0 && list.length <= 5
    ? `Sorry, we currently deliver only to ${list.join(", ")}`
    : "Sorry, we don't deliver to this pincode yet";
}

/** checkPincode("313001") -> { valid, deliverable, message, city } */
function checkPincode(raw) {
  const pincode = String(raw ?? "").trim();
  if (!isValidPincode(pincode)) {
    return { pincode, valid: false, deliverable: false, message: "Please enter a valid 6-digit pincode" };
  }
  if (!isServiceable(pincode)) {
    return { pincode, valid: true, deliverable: false, message: notServiceableMessage() };
  }
  const city = shop.SERVICEABLE_AREAS?.[pincode] || null; // e.g. "Udaipur"
  return {
    pincode,
    valid: true,
    deliverable: true,
    city,
    message: city ? `We deliver to ${pincode}, ${city}` : `We deliver to ${pincode}`,
  };
}

module.exports = { isValidPincode, isServiceable, notServiceableMessage, checkPincode };
