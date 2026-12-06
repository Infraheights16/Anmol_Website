// POST /api/orders - a customer places a cash-on-delivery order.
//
//   rate limit -> price it from the DB -> validate everything
//   -> take the next order number -> save -> reply 201 -> email the owner

import { Router } from "express";
import { orderLimiter } from "../middleware/rateLimit";
import { orderRepository } from "../repositories/orderRepository";
import { notifyOwnerOfOrder } from "../services/notifications";
import { priceOrder } from "../services/pricing";

export const orderRoutes = Router();

orderRoutes.post("/", orderLimiter, async (req, res) => {
  const body = req.body ?? {};
  const customer = body.customer ?? {};
  const address = body.address ?? {};

  // 1. Price it on the server. Throws 400 for an empty or tampered cart.
  const priced = await priceOrder(body.items, body.slot);

  // 2. Build the order from ONLY the fields a customer may set (no mass
  //    assignment: status, totals and order number are ours to decide).
  const order = orderRepository.build({
    customer: { name: customer.name, phone: customer.phone, email: customer.email },
    address: {
      line1: address.line1,
      landmark: address.landmark,
      city: address.city,
      pincode: address.pincode,
    },
    slot: body.slot,
    paymentMethod: body.paymentMethod,
    ...priced, // items (with price snapshot), subtotal, deliveryFee, total
  });

  // 3. Validate, take a number, save (see orderRepository.create).
  await orderRepository.create(order);

  res.status(201).json({ order });

  notifyOwnerOfOrder(order).catch((err: Error) =>
    console.error(`[mail] Order ${order.orderNumber} saved, but the email failed:`, err.message)
  );
});
