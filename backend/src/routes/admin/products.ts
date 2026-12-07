// GET   /api/admin/products        every pack, hidden ones too
// PATCH /api/admin/products/:id    { price, mrp, inStock, isActive }

import { Router } from "express";
import { ErrorCode } from "../../../../shared";
import { productRepository, type ProductEdit } from "../../repositories/productRepository";
import { AppError } from "../../utils/AppError";

export const adminProductRoutes = Router();

// What the admin may change in v1. Name, slug, photo etc. come later.
const EDITABLE = ["price", "mrp", "inStock", "isActive"] as const;

adminProductRoutes.get("/", async (_req, res) => {
  res.json({ products: await productRepository.listAll() });
});

adminProductRoutes.patch("/:id", async (req, res) => {
  // Copy only the allowed fields that were actually sent. The schema
  // checks the values themselves (whole rupees, MRP >= price...).
  const changes: ProductEdit = {};
  for (const key of EDITABLE) {
    if (req.body?.[key] !== undefined) (changes as Record<string, unknown>)[key] = req.body[key];
  }

  // Orders already placed keep their own price snapshot, so this only
  // affects new orders.
  const product = await productRepository.update(req.params.id, changes);
  if (!product) throw new AppError(404, ErrorCode.PRODUCT_NOT_FOUND);
  res.json({ product });
});
