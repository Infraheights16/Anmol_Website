// A message sent from the website's Contact form.

const mongoose = require("mongoose");

// Must match the SUBJECTS list in frontend/src/pages/Contact.jsx.
// The backend checks it too, because anyone can send any text with Postman.
const SUBJECTS = [
  "General Enquiry",
  "Bulk / Retail Order",
  "Partnership / Distribution",
  "Product Feedback",
  "Something Else",
];

const STATUSES = ["new", "replied", "closed"];

// Accepts what people actually type - "98765 43210", "+91-98765-43210",
// "09876543210" - and stores one clean format: "9876543210".
function normalisePhone(value) {
  if (typeof value !== "string") return value;
  let digits = value.replace(/\D/g, ""); // keep digits only
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter your name"],
      trim: true,
      minlength: [2, "Name is too short"],
      maxlength: [80, "Name is too long"],
    },

    phone: {
      type: String,
      required: [true, "Please enter your phone number"],
      set: normalisePhone, // runs BEFORE validation, on every assignment
      // Indian mobile: 10 digits starting with 6, 7, 8 or 9
      match: [/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number"],
    },

    email: {
      type: String,
      required: [true, "Please enter your email"],
      trim: true,
      lowercase: true,
      maxlength: [120, "Email is too long"],
      // Simple sanity check: something@something.something
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },

    subject: {
      type: String,
      required: [true, "Please choose a subject"],
      enum: { values: SUBJECTS, message: "Please choose a subject from the list" },
    },

    message: {
      type: String,
      required: [true, "Please write a message"],
      trim: true,
      minlength: [5, "Message is too short"],
      maxlength: [2000, "Message is too long (2000 characters max)"],
    },

    // Admin workflow: new -> replied -> closed. Never set by the public form.
    status: { type: String, enum: STATUSES, default: "new" },

    // When the owner was emailed about it (null = not emailed / email off).
    notifiedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// Admin panel lists newest first, often filtered by status.
enquirySchema.index({ status: 1, createdAt: -1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);

module.exports = { Enquiry, SUBJECTS, STATUSES };
