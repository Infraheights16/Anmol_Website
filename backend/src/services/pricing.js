// Turns "which packs and how many" into a priced order - using prices
// from the DATABASE, never from the browser.
//
// The cart in the browser lives in localStorage; anyone can open DevTools
// and change a ₹125 pack to ₹1. So the browser sends only
//   [{ productId, quantity }]
// and the server looks up every price itself (Day 1: never trust the frontend).

const mongoose = require("mongoose");
const Product = require("../models/Product");
const HttpError = require("../utils/HttpError");
const shop = require("../config/shop");

function deliveryFeeFor(subtotal, slot) {
  if (slot === "express") return shop.DELIVERY_FEE;
  return subtotal >= shop.FREE_DELIVERY_ABOVE ? 0 : shop.DELIVERY_FEE;
}

/**
 * priceOrder([{ productId, quantity }], "standard")
 *   -> { items: [...snapshot lines], subtotal, deliveryFee, total }
 * Throws HttpError(400) with a customer-friendly message when the cart is
 * empty, has an unknown/hidden/out-of-stock pack, or a silly quantity.
 */
async function priceOrder(rawItems, slot) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new HttpError(400, "Your cart is empty");
  }

  // Merge duplicates: two lines of the same pack become one.
  const qtyById = new Map();
  for (const line of rawItems) {
    const id = String(line?.productId ?? "");
    const qty = Number(line?.quantity);
    if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Your cart has an item we don't recognise. Please refresh the cart.");
    if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, "Quantities must be whole numbers of 1 or more");
    qtyById.set(id, (qtyById.get(id) || 0) + qty);
  }

  const products = await Product.find({ _id: { $in: [...qtyById.keys()] }, isActive: true });
  if (products.length !== qtyById.size) {
    throw new HttpError(400, "One of the packs in your cart is no longer available. Please refresh the cart.");
  }

  const items = products.map((p) => {
    const quantity = qtyById.get(p.id);
    if (!p.inStock) throw new HttpError(400, `${p.name} is out of stock right now`);
    if (quantity > shop.MAX_QTY_PER_PACK) {
      throw new HttpError(400, `You can order at most ${shop.MAX_QTY_PER_PACK} of ${p.name} at once. For bulk orders, contact us.`);
    }
    return {
      product: p._id,
      slug: p.slug,
      name: p.name,
      packLabel: p.packLabel,
      image: p.image,
      unitPrice: p.price, // ← from the database
      quantity,
      lineTotal: p.price * quantity,
    };
  });

  // Keep the shop's display order (6, 12, 30), not whatever order the cart had.
  const order = new Map(products.map((p) => [p.id, p.sortOrder]));
  items.sort((a, b) => order.get(String(a.product)) - order.get(String(b.product)));

  const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const deliveryFee = deliveryFeeFor(subtotal, slot);

  return { items, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

module.exports = { priceOrder, deliveryFeeFor };
