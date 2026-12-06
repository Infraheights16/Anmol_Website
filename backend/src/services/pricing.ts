// Turns "which packs and how many" into a priced order - using prices
// from the DATABASE, never from the browser.
//
// The cart in the browser lives in localStorage; anyone can open DevTools
// and change a Rs 125 pack to Rs 1. So the browser sends only
//   [{ productId, quantity }]
// and the server looks up every price itself (Day 1: never trust the frontend).

import { isValidObjectId, type Types } from "mongoose";
import { ErrorCode, Slot } from "../../../shared";
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE, MAX_QTY_PER_PACK } from "../config/shop";
import type { IOrderItem } from "../models/Order";
import { productRepository } from "../repositories/productRepository";
import { AppError } from "../utils/AppError";

export function deliveryFeeFor(subtotal: number, slot: unknown): number {
  if (slot === Slot.Express) return DELIVERY_FEE;
  return subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
}

export interface PricedOrder {
  items: IOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

/**
 * priceOrder([{ productId, quantity }], "standard")
 *   -> { items: [...snapshot lines], subtotal, deliveryFee, total }
 * Throws AppError(400) with a code when the cart is empty, has an
 * unknown/hidden/out-of-stock pack, or a silly quantity.
 */
export async function priceOrder(rawItems: unknown, slot: unknown): Promise<PricedOrder> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new AppError(400, ErrorCode.CART_EMPTY);
  }

  // Merge duplicates: two lines of the same pack become one.
  const qtyById = new Map<string, number>();
  for (const line of rawItems as { productId?: unknown; quantity?: unknown }[]) {
    const id = String(line?.productId ?? "");
    const qty = Number(line?.quantity);
    if (!isValidObjectId(id)) throw new AppError(400, ErrorCode.CART_ITEM_UNKNOWN);
    if (!Number.isInteger(qty) || qty < 1) throw new AppError(400, ErrorCode.QUANTITY_INVALID);
    qtyById.set(id, (qtyById.get(id) ?? 0) + qty);
  }

  const products = await productRepository.findActiveByIds([...qtyById.keys()]);
  if (products.length !== qtyById.size) throw new AppError(400, ErrorCode.PRODUCT_UNAVAILABLE);

  // Keep the shop's display order (6, 12, 30), not whatever order the cart had.
  products.sort((a, b) => a.sortOrder - b.sortOrder);

  const items: IOrderItem[] = products.map((p) => {
    const quantity = qtyById.get(p.id as string) ?? 0;
    if (!p.inStock) throw new AppError(400, ErrorCode.OUT_OF_STOCK, { product: p.name });
    if (quantity > MAX_QTY_PER_PACK) {
      throw new AppError(400, ErrorCode.QUANTITY_TOO_HIGH, { product: p.name, max: MAX_QTY_PER_PACK });
    }
    return {
      product: p._id as Types.ObjectId,
      slug: p.slug,
      name: p.name,
      packLabel: p.packLabel,
      image: p.image,
      unitPrice: p.price, // <- from the database
      quantity,
      lineTotal: p.price * quantity,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const deliveryFee = deliveryFeeFor(subtotal, slot);

  return { items, subtotal, deliveryFee, total: subtotal + deliveryFee };
}
