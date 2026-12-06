// The signed-in customer's own orders.
//
//   GET /api/my/orders                -> { orders }  newest first
//   GET /api/my/orders/ANM-1031       -> { order }   404 if it isn't theirs
//
// Every query includes the customer's id, so nobody can read someone
// else's order by guessing its number.

import { Router } from "express";
import { ErrorCode } from "../../../shared";
import { requireCustomer } from "../middleware/requireCustomer";
import { orderRepository } from "../repositories/orderRepository";
import { AppError } from "../utils/AppError";

export const myRoutes = Router();

myRoutes.use((_req, res, next) => {
  res.set("Cache-Control", "no-store"); // private
  next();
});
myRoutes.use(requireCustomer);

myRoutes.get("/orders", async (req, res) => {
  res.json({ orders: await orderRepository.listForCustomer(req.customer!._id) });
});

myRoutes.get("/orders/:orderNumber", async (req, res) => {
  const order = await orderRepository.findForCustomer(req.customer!._id, String(req.params.orderNumber).toUpperCase());
  if (!order) throw new AppError(404, ErrorCode.ORDER_NOT_FOUND);
  res.json({ order });
});
