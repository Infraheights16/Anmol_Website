// A pack of Anmol eggs (6, 12 or 30). One document per pack.

import { Schema, model, type HydratedDocument } from "mongoose";
import { ErrorCode } from "../../../shared";

// Colours like "#3b7fb5"
const HEX_COLOUR = /^#[0-9a-fA-F]{6}$/;

export interface IProduct {
  slug: string;
  name: string;
  eggCount: number;
  packLabel: string;
  pitch?: string;
  description?: string;
  image: string;
  tagColour?: string;
  tagName?: string;
  badge?: string | null;
  price: number;
  mrp?: number | null;
  inStock: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
export type ProductDoc = HydratedDocument<IProduct>;

const productSchema = new Schema<IProduct>(
  {
    // URL-friendly unique name, e.g. "anmol-six". The seed script and the
    // admin panel find products by slug, because ids differ per database.
    slug: {
      type: String,
      required: true,
      unique: true, // creates a unique index (Day 6)
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, "Slug may only contain a-z, 0-9 and -"],
    },

    name: { type: String, required: true, trim: true, maxlength: 60 },
    eggCount: { type: Number, required: true, min: 1, max: 360 },
    packLabel: { type: String, required: true, trim: true, maxlength: 30 }, // "6 Eggs"
    pitch: { type: String, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1000 },

    // Path under the frontend's /public folder now; a full https:// URL
    // (Cloudinary) once admins can upload photos.
    image: { type: String, required: true, trim: true },

    tagColour: { type: String, match: [HEX_COLOUR, "tagColour must look like #3b7fb5"] },
    tagName: { type: String, trim: true, maxlength: 30 },
    badge: { type: String, trim: true, maxlength: 20, default: null }, // "BEST SELLER"

    // Money is stored as whole rupees (integers). Never floats: 0.1 + 0.2
    // is 0.30000000000000004 in JavaScript, and that's not OK for prices.
    price: {
      type: Number,
      required: true,
      min: [0, ErrorCode.PRICE_INVALID],
      validate: { validator: Number.isInteger, message: ErrorCode.PRICE_INVALID },
    },
    mrp: {
      type: Number,
      min: [0, ErrorCode.MRP_INVALID],
      validate: [
        { validator: (v: number | null) => v == null || Number.isInteger(v), message: ErrorCode.MRP_INVALID },
        {
          // Needs to see the price too, so it uses `this` (the document).
          // Runs on save(); that's why the admin route loads -> changes -> saves.
          validator: function (this: { price: number }, v: number | null) {
            return v == null || v >= this.price;
          },
          message: ErrorCode.MRP_BELOW_PRICE,
        },
      ],
    },

    inStock: { type: Boolean, default: true },

    // false = hidden from the website, without deleting the product
    // (old orders still point at it).
    isActive: { type: Boolean, default: true },

    // Display order on the site: smallest first.
    sortOrder: { type: Number, default: 0 },
  },
  {
    timestamps: true, // adds createdAt / updatedAt automatically

    // What res.json(product) sends: "id" instead of "_id", no "__v".
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

// The shop page: active packs in display order.
productSchema.index({ isActive: 1, sortOrder: 1 });

export const Product = model<IProduct>("Product", productSchema);
