// GET   /api/admin/products        every pack, hidden ones too
// PATCH /api/admin/products/:id    { price, mrp, inStock, isActive }

const express = require("express");
const Product = require("../../models/Product");
const HttpError = require("../../utils/HttpError");

const router = express.Router();

// What the admin may change in v1. Name, slug, photo etc. are phase 2.
const EDITABLE = ["price", "mrp", "inStock", "isActive"];

router.get("/", async (req, res) => {
  const products = await Product.find().sort({ sortOrder: 1 });
  res.json({ products });
});

router.patch("/:id", async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");

  // Copy only the allowed fields that were actually sent.
  for (const key of EDITABLE) {
    if (req.body?.[key] !== undefined) product[key] = req.body[key];
  }

  // Load -> change -> save() runs EVERY schema check with the whole
  // document in view, including "MRP must be at least the price", which
  // needs to see both fields at once. Orders already placed keep their
  // own price snapshot, so this only affects new orders.
  await product.save();

  res.json({ product });
});

module.exports = router;
