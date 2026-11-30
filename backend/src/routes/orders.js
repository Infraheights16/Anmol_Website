// POST /api/orders - a customer places a cash-on-delivery order.
//
//   rate limit -> price it from the DB -> validate everything
//   -> take the next order number -> save -> reply 201 -> email the owner

const express = require("express");
const { Order } = require("../models/Order");
const { nextSequence } = require("../models/Counter");
const { orderLimiter } = require("../middleware/rateLimit");
const { priceOrder } = require("../services/pricing");
const { sendMail, escapeHtml } = require("../services/mailer");

const router = express.Router();

const FIRST_ORDER_NUMBER = 1000; // first order is ANM-1001

router.post("/", orderLimiter, async (req, res) => {
  const body = req.body || {};
  const customer = body.customer || {};
  const address = body.address || {};

  // 1. Price it on the server. Throws 400 for an empty or tampered cart.
  const priced = await priceOrder(body.items, body.slot);

  // 2. Build the order from ONLY the fields a customer may set (no mass
  //    assignment: status, totals and order number are ours to decide).
  const order = new Order({
    orderNumber: "PENDING", // placeholder until validation passes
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

  // 3. Validate BEFORE taking a number, so a typo in the pincode doesn't
  //    use up ANM-1007 and leave a gap. Throws ValidationError -> 400.
  await order.validate();

  // 4. Atomic counter: two customers at the same second still get
  //    different numbers.
  order.orderNumber = `ANM-${FIRST_ORDER_NUMBER + (await nextSequence("order"))}`;
  await order.save();

  res.status(201).json({ order });

  notifyOwner(order).catch((err) =>
    console.error(`[mail] Order ${order.orderNumber} saved, but the email failed:`, err.message)
  );
});

async function notifyOwner(order) {
  const { orderNumber, customer, address, items, subtotal, deliveryFee, total, slot } = order;
  const lines = items.map((i) => `${i.name} (${i.packLabel}) x ${i.quantity} = Rs ${i.lineTotal}`);
  const fullAddress = [address.line1, address.landmark, `${address.city} - ${address.pincode}`]
    .filter(Boolean)
    .join(", ");

  const sent = await sendMail({
    subject: `New order ${orderNumber} - Rs ${total} COD - ${customer.name}`,
    replyTo: customer.email || undefined,
    text:
      `New cash-on-delivery order ${orderNumber}\n\n` +
      `${lines.join("\n")}\n\nSubtotal: Rs ${subtotal}\nDelivery: Rs ${deliveryFee} (${slot})\n` +
      `COLLECT:  Rs ${total}\n\n${customer.name}, +91 ${customer.phone}\n${fullAddress}\n`,
    html: `
      <h2 style="margin:0 0 12px">New order ${escapeHtml(orderNumber)}</h2>
      <p>${lines.map(escapeHtml).join("<br>")}</p>
      <p>Subtotal: Rs ${subtotal}<br>Delivery (${escapeHtml(slot)}): Rs ${deliveryFee}<br>
         <b>Collect on delivery: Rs ${total}</b></p>
      <p><b>${escapeHtml(customer.name)}</b>,
         <a href="tel:+91${escapeHtml(customer.phone)}">+91 ${escapeHtml(customer.phone)}</a><br>
         ${escapeHtml(fullAddress)}</p>`,
  });

  if (sent) {
    order.notifiedAt = new Date();
    await order.save();
  }
}

module.exports = router;
