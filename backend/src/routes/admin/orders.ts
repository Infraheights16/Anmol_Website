// GET   /api/admin/orders?status=new&q=1048&page=1   list, newest first
// GET   /api/admin/orders/:id                       one order, in full
// PATCH /api/admin/orders/:id/status  { status, note }

import { Router } from "express";
import { ErrorCode, isOneOf, ORDER_STATUSES, OrderStatus } from "../../../../shared";
import { orderRepository } from "../../repositories/orderRepository";
import { allowedNext, canMove } from "../../services/orderFlow";
import { sendSafely } from "../../services/mailer";
import { emailCustomerStatusChanged } from "../../services/notifications";
import { getSettings } from "../../services/settings";
import { AppError } from "../../utils/AppError";
import { pageCount, pageParams, statusParam, textParam } from "./helpers";

export const adminOrderRoutes = Router();

adminOrderRoutes.get("/", async (req, res) => {
  const status = statusParam(req.query.status, ORDER_STATUSES);
  const page = pageParams(req.query.page);

  const [{ orders, total }, counts] = await Promise.all([
    orderRepository.list({ status, q: textParam(req.query.q) }, page),
    orderRepository.countByStatus(),
  ]);
  res.json({ orders, total, page: page.page, pages: pageCount(total), counts });
});

adminOrderRoutes.get("/:id", async (req, res) => {
  const [order, { orderFlow }] = await Promise.all([orderRepository.findById(req.params.id), getSettings()]);
  if (!order) throw new AppError(404, ErrorCode.ORDER_NOT_FOUND);
  res.json({ order, allowedNext: allowedNext(order.status, orderFlow) });
});

adminOrderRoutes.patch("/:id/status", async (req, res) => {
  const to: unknown = req.body?.status;
  const note = String(req.body?.note ?? "").trim();
  if (!isOneOf(ORDER_STATUSES, to)) throw new AppError(400, ErrorCode.UNKNOWN_STATUS);

  const [from, { orderFlow }] = await Promise.all([orderRepository.findStatus(req.params.id), getSettings()]);
  if (!from) throw new AppError(404, ErrorCode.ORDER_NOT_FOUND);

  if (!canMove(from, to, orderFlow)) throw new AppError(400, ErrorCode.STATUS_MOVE_NOT_ALLOWED, { from, to });
  if (to === OrderStatus.Cancelled && !note) throw new AppError(400, ErrorCode.CANCEL_REASON_REQUIRED);

  const updated = await orderRepository.moveStatus(req.params.id, from, to, note);
  if (!updated) throw new AppError(409, ErrorCode.ORDER_CHANGED_MEANWHILE);

  // Tell the customer (confirmed / out for delivery / delivered / cancelled).
  await sendSafely(`order ${updated.orderNumber} ${to} -> customer`, () => emailCustomerStatusChanged(updated));

  res.json({ order: updated, allowedNext: allowedNext(updated.status, orderFlow) });
});
