// A pack of Anmol eggs (6, 12 or 30). One document per pack.

const mongoose = require("mongoose");

// Colours like "#3b7fb5"
const HEX_COLOUR = /^#[0-9a-fA-F]{6}$/;

const productSchema = new mongoose.Schema(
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
      min: [0, "Price can't be negative"],
      validate: { validator: Number.isInteger, message: "Price must be whole rupees" },
    },
    mrp: {
      type: Number,
      min: 0,
      validate: [
        { validator: Number.isInteger, message: "MRP must be whole rupees" },
        {
          // Needs to see the price too, so it uses `this` (the document).
          // Runs on save(); that's why the admin route loads -> changes -> saves.
          validator: function (v) {
            return v == null || v >= this.price;
          },
          message: "MRP must be at least the price",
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
      transform: (doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("Product", productSchema);
