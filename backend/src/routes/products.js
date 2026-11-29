// Public product catalogue. Read-only: changing products is an admin job
// and will live under /api/admin/products, behind login.

const express = require("express");
const Product = require("../models/Product");
const HttpError = require("../utils/HttpError");

const router = express.Router();

// Fields the public site needs. isActive, sortOrder and timestamps are
// internal, so they're left out (a "projection", Day 8).
const PUBLIC_FIELDS =
  "slug name eggCount packLabel pitch description image tagColour tagName badge price mrp inStock";

// Browsers and Netlify may reuse a response for 60 seconds. Keeps the API
// quiet when many people browse at once; a price change shows up within
// a minute.
function cacheFor60s(req, res, next) {
  res.set("Cache-Control", "public, max-age=60");
  next();
}

// GET /api/products -> all packs shown on the site, in display order
router.get("/", cacheFor60s, async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ sortOrder: 1 })
    .select(PUBLIC_FIELDS);

  res.json({ products });
});

// GET /api/products/anmol-six -> one pack
router.get("/:slug", cacheFor60s, async (req, res) => {
  const product = await Product.findOne({
    slug: req.params.slug.toLowerCase(),
    isActive: true,
  }).select(PUBLIC_FIELDS);

  if (!product) throw new HttpError(404, "Product not found");

  res.json({ product });
});

module.exports = router;
