// Indian mobile numbers: one cleaner and one check, shared by every model
// that stores a phone (Enquiry, Order).

const validator = require("validator");

// Accepts what people actually type - "98765 43210", "+91-98765-43210",
// "09876543210" - and returns one clean format: "9876543210".
function normalisePhone(value) {
  if (typeof value !== "string") return value;
  let digits = value.replace(/\D/g, ""); // keep digits only
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

// Ready-made schema field: sanitise first, then validate.
const phoneField = {
  type: String,
  required: [true, "Please enter your phone number"],
  set: normalisePhone,
  validate: {
    validator: (v) => /^\d{10}$/.test(v) && validator.isMobilePhone(v, "en-IN"),
    message: "Please enter a valid 10-digit mobile number",
  },
};

module.exports = { normalisePhone, phoneField };
