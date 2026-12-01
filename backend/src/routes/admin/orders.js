// GET   /api/admin/orders?status=new&q=1048&page=1   list, newest first
// GET   /api/admin/orders/:id                       one order, in full
// PATCH /api/admin/orders/:id/status  { status, note }

const express = require("express");
const { Order, ORDER_STATUSES } = require("../../models/Order");
const { allowedNext, canMove } = require("../../services/orderFlow");
const { countByStatus, pageParams, escapeRegex } = require("./helpers");
const HttpError = require("../../utils/HttpError");

const router = express.Router();

router.get("/", async (req, res) => {
  const filter = {};

  const status = String(req.query.status || "");
  if (status && status !== "all") {
    if (!ORDER_STATUSES.includes(status)) throw new HttpError(400, "Unknown status");
    filter.status = status;
  }

  // Search box: "1048", "ANM-1048", a phone number, or part of a name.
  const q = String(req.query.q || "").trim().slice(0, 60);
  if (q) {
    const digits = q.replace(/\D/g, "");
    const or = [{ "customer.name": new RegExp(escapeRegex(q), "i") }];
    if (digits) {
      or.push({ orderNumber: `ANM-${digits}` });
      if (digits.length >= 4) or.push({ "customer.phone": new RegExp(digits) });
    }
    filter.$or = or;
  }

  const { page, limit, skip } = pageParams(req.query.page);

  // Run the three queries at the same time instead of one after another.
  const [orders, total, counts] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      // The list only needs these fields - don't ship every address.
      .select("orderNumber customer address.pincode items.name items.quantity total status createdAt"),
    Order.countDocuments(filter),
    countByStatus(Order, ORDER_STATUSES),
  ]);

  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / limit)), counts });
});

router.get("/:id", async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, "Order not found");
  res.json({ order, allowedNext: allowedNext(order.status) });
});

router.patch("/:id/status", async (req, res) => {
  const to = String(req.body?.status || "");
  const note = String(req.body?.note || "").trim();

  const order = await Order.findById(req.params.id).select("status");
  if (!order) throw new HttpError(404, "Order not found");

  if (!canMove(order.status, to)) {
    throw new HttpError(400, `Can't move an order from "${order.status}" to "${to}"`);
  }
  if (to === "cancelled" && !note) {
    throw new HttpError(400, "Please write why the order is cancelled");
  }

  // Update in ONE atomic step, and only if the status is still what we just
  // read. If the order was changed meanwhile (two phones open, double
  // click), the filter matches nothing and we answer 409 instead of
  // silently overwriting someone else's change.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: order.status },
    {
      $set: { status: to },
      $push: { statusHistory: { status: to, note: note || undefined, at: new Date() } },
    },
    // returnDocument "after": give back the order AFTER the change (Mongoose
    // 9 name for the old `new: true`). runValidators: updates skip
    // schema checks unless asked (enum, maxlength on the note...).
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) throw new HttpError(409, "This order was just changed by someone else. Reload the page.");

  res.json({ order: updated, allowedNext: allowedNext(updated.status) });
});

module.exports = router;
