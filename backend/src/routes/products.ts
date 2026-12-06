// Public product catalogue. Read-only: changing products is an admin job
// and lives under /api/admin/products, behind login.

import { Router } from "express";
import { ErrorCode } from "../../../shared";
import { publicCache } from "../middleware/publicCache";
import { productRepository } from "../repositories/productRepository";
import { AppError } from "../utils/AppError";

export const productRoutes = Router();

// GET /api/products -> all packs shown on the site, in display order
productRoutes.get("/", publicCache, async (_req, res) => {
  res.json({ products: await productRepository.listPublic() });
});

// GET /api/products/anmol-six -> one pack
productRoutes.get("/:slug", publicCache, async (req, res) => {
  const product = await productRepository.findPublicBySlug(String(req.params.slug));
  if (!product) throw new AppError(404, ErrorCode.PRODUCT_NOT_FOUND);
  res.json({ product });
});
