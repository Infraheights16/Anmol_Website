// POST /api/orders - a signed-in customer places a cash-on-delivery order.
//
//   rate limit -> signed in? -> price it from the DB -> validate everything
//   -> take the next order number -> save -> email customer + shop -> reply 201

import { Router } from "express";
import { isOneOf, Slot, SLOTS } from "../../../shared";
import { orderLimiter } from "../middleware/rateLimit";
import { requireCustomer } from "../middleware/requireCustomer";
import { orderRepository } from "../repositories/orderRepository";
import { expectedDelivery } from "../services/eta";
import { sendSafely } from "../services/mailer";
import { emailCustomerOrderPlaced, notifyOwnerOfOrder } from "../services/notifications";
import { priceOrder } from "../services/pricing";

export const orderRoutes = Router();

// Ordering needs a Google sign-in (v2): every order then has a verified
// email for updates, and shows up in the customer's My Orders.
orderRoutes.post("/", orderLimiter, requireCustomer, async (req, res) => {
  const account = req.customer!;
  const body = req.body ?? {};
  const customer = body.customer ?? {};
  const address = body.address ?? {};

  // 1. Price it on the server. Throws 400 for an empty or tampered cart.
  const priced = await priceOrder(body.items, body.slot);

  // 2. Build the order from ONLY the fields a customer may set (no mass
  //    assignment: status, totals and order number are ours to decide).
  //    The email is the account's (Google-verified), not typed in.
  const slot = isOneOf(SLOTS, body.slot) ? body.slot : Slot.Standard;
  const order = orderRepository.build({
    customerId: account._id,
    customer: { name: customer.name, phone: customer.phone, email: account.email },
    address: {
      line1: address.line1,
      landmark: address.landmark,
      city: address.city,
      pincode: address.pincode,
    },
    slot: body.slot,
    paymentMethod: body.paymentMethod,
    expectedBy: expectedDelivery(new Date(), slot),
    ...priced, // items (with price snapshot), subtotal, deliveryFee, total
  });

  // 3. Validate, take a number, save (see orderRepository.create).
  await orderRepository.create(order);

  // 4. Emails BEFORE answering: on Netlify the function can be frozen the
  //    moment it answers. Both at once; a mail problem never fails the order.
  await Promise.all([
    sendSafely(`order ${order.orderNumber} -> customer`, () => emailCustomerOrderPlaced(order)),
    sendSafely(`order ${order.orderNumber} -> shop`, () => notifyOwnerOfOrder(order)),
  ]);

  res.status(201).json({ order });
});
