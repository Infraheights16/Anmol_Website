// A customer's order (cash on delivery).

import { Schema, model, type HydratedDocument, type Types } from "mongoose";
import validator from "validator";
import {
  ErrorCode,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  SLOTS,
  OrderStatus,
  PaymentMethod,
  Slot,
  type OrderStatus as OrderStatusT,
  type PaymentMethod as PaymentMethodT,
  type Slot as SlotT,
} from "../../../shared";
import { isServiceable, isValidPincode } from "../services/delivery";
import { getSettings } from "../services/settings";
import { phoneField } from "../utils/phone";
import { wordsOf } from "../utils/text";

export interface IOrderItem {
  product: Types.ObjectId;
  slug: string;
  name: string;
  packLabel: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface IStatusChange {
  status: OrderStatusT;
  at: Date;
  note?: string;
}

export interface IOrder {
  orderNumber: string;
  /** The signed-in customer who placed it (missing on old guest orders). */
  customerId?: Types.ObjectId;
  /** The day it should arrive by (India), set when it is placed. */
  expectedBy?: Date;
  customer: {
    name: string;
    /** Lower-case words of the name, for the indexed admin search. */
    nameWords?: string[];
    phone: string;
    email?: string;
  };
  address: { line1: string; landmark?: string; city: string; pincode: string };
  items: IOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  slot: SlotT;
  paymentMethod: PaymentMethodT;
  status: OrderStatusT;
  statusHistory: IStatusChange[];
  notifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
export type OrderDoc = HydratedDocument<IOrder>;

const wholeRupees = { validator: Number.isInteger, message: ErrorCode.PRICE_INVALID };

// One line of the order. Name, label, image and PRICE are copied from the
// product at the moment of ordering (a "snapshot"), so changing a price
// later never changes what an old order says the customer owes.
const orderItemSchema = new Schema<IOrderItem>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    packLabel: { type: String, required: true },
    image: { type: String },
    unitPrice: { type: Number, required: true, min: 0, validate: wholeRupees },
    quantity: {
      type: Number,
      required: true,
      min: [1, ErrorCode.QUANTITY_INVALID],
      // The upper limit is a setting (maxQtyPerPack), checked in services/pricing.ts.
      validate: { validator: Number.isInteger, message: ErrorCode.QUANTITY_INVALID },
    },
    lineTotal: { type: Number, required: true, min: 0, validate: wholeRupees },
  },
  { _id: false } // lines don't need their own ids
);

const statusChangeSchema = new Schema<IStatusChange>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: [300, ErrorCode.NOTE_TOO_LONG] },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    // Human-friendly number customers can read out on the phone: "ANM-1001".
    orderNumber: { type: String, required: true, unique: true },

    // Who placed it. Old v1 orders were guest orders and have none, until
    // the customer signs in with the same email (see auth route).
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },

    // Delivery date promised in the order email (services/eta.ts).
    expectedBy: { type: Date },

    // Nested objects: error details come back as "customer.phone",
    // "address.pincode" etc, so the form knows which field to mark.
    customer: {
      name: {
        type: String,
        required: [true, ErrorCode.NAME_REQUIRED],
        trim: true,
        minlength: [2, ErrorCode.NAME_TOO_SHORT],
        maxlength: [80, ErrorCode.NAME_TOO_LONG],
      },
      // Filled in from `name` before every validate (see the hook below).
      // Not sent to the browser: it's only for searching.
      nameWords: { type: [String], select: false, default: undefined },
      phone: phoneField,
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: [120, ErrorCode.EMAIL_TOO_LONG],
        validate: {
          // optional: empty is fine, anything typed must be a real email
          validator: (v: string) => !v || validator.isEmail(v),
          message: ErrorCode.EMAIL_INVALID,
        },
      },
    },

    address: {
      line1: {
        type: String,
        required: [true, ErrorCode.ADDRESS_REQUIRED],
        trim: true,
        minlength: [5, ErrorCode.ADDRESS_TOO_SHORT],
        maxlength: [200, ErrorCode.ADDRESS_TOO_LONG],
      },
      landmark: { type: String, trim: true, maxlength: [100, ErrorCode.LANDMARK_TOO_LONG] },
      city: {
        type: String,
        required: [true, ErrorCode.CITY_REQUIRED],
        trim: true,
        minlength: [2, ErrorCode.CITY_TOO_SHORT],
        maxlength: [60, ErrorCode.CITY_TOO_LONG],
      },
      pincode: {
        type: String,
        required: [true, ErrorCode.PINCODE_REQUIRED],
        trim: true,
        // Same rules as the instant check on checkout (services/delivery.ts).
        validate: [
          { validator: isValidPincode, message: ErrorCode.PINCODE_INVALID }, // 6 digits, not starting with 0
          // async: reads the pincode list from the settings (Mongoose waits for it)
          { validator: isServiceable, message: ErrorCode.PINCODE_NOT_SERVICEABLE },
        ],
      },
    },

    items: {
      type: [orderItemSchema],
      validate: { validator: (v: unknown[]) => v.length > 0, message: ErrorCode.CART_EMPTY },
    },

    subtotal: { type: Number, required: true, min: 0, validate: wholeRupees },
    deliveryFee: { type: Number, required: true, min: 0, validate: wholeRupees },
    total: { type: Number, required: true, min: 0, validate: wholeRupees },

    // enum: a value that exists at all. validate: one the owner has switched on (settings).
    slot: {
      type: String,
      enum: { values: SLOTS, message: ErrorCode.SLOT_INVALID },
      default: Slot.Standard,
      validate: {
        validator: async (v: SlotT) => (await getSettings()).slots.includes(v),
        message: ErrorCode.SLOT_INVALID,
      },
    },
    paymentMethod: {
      type: String,
      enum: { values: PAYMENT_METHODS, message: ErrorCode.PAYMENT_METHOD_INVALID },
      default: PaymentMethod.CashOnDelivery,
      validate: {
        validator: async (v: PaymentMethodT) => (await getSettings()).paymentMethods.includes(v),
        message: ErrorCode.PAYMENT_METHOD_INVALID,
      },
    },

    status: { type: String, enum: ORDER_STATUSES, default: OrderStatus.New },
    statusHistory: { type: [statusChangeSchema], default: () => [{ status: OrderStatus.New, at: new Date() }] },

    // When the owner was emailed about it (null = not emailed / email off).
    notifiedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        const customer = ret.customer as Record<string, unknown> | undefined;
        if (customer) delete customer.nameWords;
        return ret;
      },
    },
  }
);

// Keep the search words in step with the name. Runs before every
// validate()/save(), so every order - new, seeded, or edited - has them.
orderSchema.pre("validate", function (this: OrderDoc) {
  if (this.customer?.name) this.customer.nameWords = wordsOf(this.customer.name);
});

// ---- Indexes: one per way we read orders (checked with npm run explain-queries) ----
// Admin "New" / "Packed" tabs: filter by status, newest first.
orderSchema.index({ status: 1, createdAt: -1 });
// Admin "All" tab, dashboard date ranges, customers list: newest first.
orderSchema.index({ createdAt: -1 });
// Search by phone (anchored prefix /^98765/) and the customer grouping.
orderSchema.index({ "customer.phone": 1, createdAt: -1 });
// Search by name: each word typed must start one of the name's words.
orderSchema.index({ "customer.nameWords": 1 });
// My Orders: one customer's orders, newest first.
orderSchema.index({ customerId: 1, createdAt: -1 });
// Linking old guest orders to a customer by their email, on sign-in.
orderSchema.index({ "customer.email": 1 });
// (orderNumber already has its unique index, from `unique: true` above.)

export const Order = model<IOrder>("Order", orderSchema);
