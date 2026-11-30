// A customer's order (cash on delivery).

const mongoose = require("mongoose");
const validator = require("validator");
const { phoneField } = require("../utils/phone");
const { isValidPincode, isServiceable, notServiceableMessage } = require("../services/delivery");
const shop = require("../config/shop");

// The order's journey. "cancelled" is allowed only before it leaves.
const ORDER_STATUSES = ["new", "confirmed", "packed", "out_for_delivery", "delivered", "cancelled"];

const wholeRupees = {
  validator: Number.isInteger,
  message: "Amounts are whole rupees",
};

// One line of the order. Name, label, image and PRICE are copied from the
// product at the moment of ordering (a "snapshot"), so changing a price
// later never changes what an old order says the customer owes.
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    packLabel: { type: String, required: true },
    image: { type: String },
    unitPrice: { type: Number, required: true, min: 0, validate: wholeRupees },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      max: [shop.MAX_QTY_PER_PACK, `At most ${shop.MAX_QTY_PER_PACK} of one pack per order`],
      validate: { validator: Number.isInteger, message: "Quantity must be a whole number" },
    },
    lineTotal: { type: Number, required: true, min: 0, validate: wholeRupees },
  },
  { _id: false } // lines don't need their own ids
);

const statusChangeSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // Human-friendly number customers can read out on the phone: "ANM-1001".
    orderNumber: { type: String, required: true, unique: true },

    // Nested objects: error details come back as "customer.phone",
    // "address.pincode" etc, so the form knows which field to mark.
    customer: {
      name: {
        type: String,
        required: [true, "Please enter your name"],
        trim: true,
        minlength: [2, "Name is too short"],
        maxlength: [80, "Name is too long"],
      },
      phone: phoneField,
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 120,
        validate: {
          // optional: empty is fine, anything typed must be a real email
          validator: (v) => !v || validator.isEmail(v),
          message: "Please enter a valid email address",
        },
      },
    },

    address: {
      line1: {
        type: String,
        required: [true, "Please enter your address"],
        trim: true,
        minlength: [5, "Please enter your full address"],
        maxlength: [200, "Address is too long"],
      },
      landmark: { type: String, trim: true, maxlength: [100, "Landmark is too long"] },
      city: {
        type: String,
        required: [true, "Please enter your city"],
        trim: true,
        minlength: [2, "City name is too short"],
        maxlength: [60, "City name is too long"],
      },
      pincode: {
        type: String,
        required: [true, "Please enter your pincode"],
        trim: true,
        // Same rules as the instant check on checkout (services/delivery.js).
        validate: [
          {
            validator: isValidPincode, // 6 digits, not starting with 0
            message: "Please enter a valid 6-digit pincode",
          },
          {
            validator: isServiceable, // in shop.SERVICEABLE_PINCODES (or no list)
            message: notServiceableMessage, // a function: Mongoose calls it for the text
          },
        ],
      },
    },

    items: {
      type: [orderItemSchema],
      validate: { validator: (v) => v.length > 0, message: "Your cart is empty" },
    },

    subtotal: { type: Number, required: true, min: 0, validate: wholeRupees },
    deliveryFee: { type: Number, required: true, min: 0, validate: wholeRupees },
    total: { type: Number, required: true, min: 0, validate: wholeRupees },

    slot: { type: String, enum: { values: shop.SLOTS, message: "Please choose a delivery slot" }, default: "standard" },
    paymentMethod: {
      type: String,
      enum: { values: shop.PAYMENT_METHODS, message: "Only cash on delivery is available right now" },
      default: "cod",
    },

    status: { type: String, enum: ORDER_STATUSES, default: "new" },
    statusHistory: { type: [statusChangeSchema], default: () => [{ status: "new" }] },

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

// Admin list: filter by status, newest first. Search by phone.
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "customer.phone": 1 });

const Order = mongoose.model("Order", orderSchema);

module.exports = { Order, ORDER_STATUSES };
