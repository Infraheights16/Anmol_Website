// Public product catalogue. Read-only: changing products is an admin job
// and lives under /api/admin/products, behind login.

import { Router, type RequestHandler } from "express";
import { ErrorCode } from "../../../shared";
import { productRepository } from "../repositories/productRepository";
import { AppError } from "../utils/AppError";

export const productRoutes = Router();

// Browsers and Netlify may reuse a response for 60 seconds. Keeps the API
// quiet when many people browse at once; a price change shows up within
// a minute.
const cacheFor60s: RequestHandler = (_req, res, next) => {
  res.set("Cache-Control", "public, max-age=60");
  next();
};

// GET /api/products -> all packs shown on the site, in display order
productRoutes.get("/", cacheFor60s, async (_req, res) => {
  res.json({ products: await productRepository.listPublic() });
});

// GET /api/products/anmol-six -> one pack
productRoutes.get("/:slug", cacheFor60s, async (req, res) => {
  const product = await productRepository.findPublicBySlug(String(req.params.slug));
  if (!product) throw new AppError(404, ErrorCode.PRODUCT_NOT_FOUND);
  res.json({ product });
});
