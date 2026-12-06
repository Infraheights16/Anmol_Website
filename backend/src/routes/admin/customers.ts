// GET /api/admin/customers?q=riya&sort=recent&page=1
//
// v1 has guest checkout, so there is no Customer collection. A "customer"
// is everyone who ordered with the same phone number, built from the
// orders themselves (see orderRepository.customers).

import { Router } from "express";
import { isOneOf } from "../../../../shared";
import { orderRepository, type CustomerSort } from "../../repositories/orderRepository";
import { pageCount, pageParams, textParam } from "./helpers";

export const customerRoutes = Router();

const SORTS: readonly CustomerSort[] = ["recent", "orders", "spent"];

customerRoutes.get("/", async (req, res) => {
  const sort: CustomerSort = isOneOf(SORTS, req.query.sort) ? req.query.sort : "recent";
  const page = pageParams(req.query.page);

  const { customers, total } = await orderRepository.customers({ q: textParam(req.query.q), sort }, page);
  res.json({ customers, total, page: page.page, pages: pageCount(total), sort });
});
