// GET /api/admin/customers?q=riya&sort=recent&page=1
//
// v1 has guest checkout, so there is no Customer collection. A "customer"
// is everyone who ordered with the same phone number: we build the list
// from the orders themselves with one aggregation, so it is always up to
// date and nothing is stored twice.

const express = require("express");
const { Order } = require("../../models/Order");
const { pageParams, escapeRegex } = require("./helpers");

const router = express.Router();

const SORTS = {
  recent: { lastOrderAt: -1 }, // ordered most recently
  orders: { orders: -1, lastOrderAt: -1 }, // most orders
  spent: { spent: -1, lastOrderAt: -1 }, // most money
};

router.get("/", async (req, res) => {
  const sort = SORTS[req.query.sort] ? req.query.sort : "recent";
  const { page, limit, skip } = pageParams(req.query.page);

  const q = String(req.query.q || "").trim().slice(0, 60);
  // Search AFTER grouping, so a match shows the person's whole history,
  // not just the orders that happen to contain the search word.
  const match = {};
  if (q) {
    const digits = q.replace(/\D/g, "");
    match.$or = [{ names: new RegExp(escapeRegex(q), "i") }];
    if (digits.length >= 3) match.$or.push({ _id: new RegExp(digits) });
  }

  const [result] = await Order.aggregate([
    // Newest first, so $first below picks each person's LATEST details
    // (they may have moved house or corrected their name).
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$customer.phone",
        name: { $first: "$customer.name" },
        names: { $addToSet: "$customer.name" }, // every name used with this phone
        email: { $max: "$customer.email" }, // any email they ever gave
        address: { $first: "$address" },
        orders: { $sum: 1 },
        cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
        // Money only from orders that weren't cancelled.
        spent: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$total"] } },
        firstOrderAt: { $min: "$createdAt" },
        lastOrderAt: { $max: "$createdAt" },
        lastOrderNumber: { $first: "$orderNumber" },
        lastStatus: { $first: "$status" },
      },
    },
    { $match: match },
    { $sort: SORTS[sort] },
    // $facet runs two pipelines on the same grouped rows: one page of
    // results AND the total count, in a single trip to the database.
    {
      $facet: {
        rows: [{ $skip: skip }, { $limit: limit }],
        total: [{ $count: "n" }],
      },
    },
  ]);

  const total = result.total[0]?.n || 0;
  res.json({
    customers: result.rows.map(({ _id, names, ...c }) => ({
      phone: _id,
      ...c,
      otherNames: names.filter((n) => n !== c.name), // "also ordered as ..."
    })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    sort,
  });
});

module.exports = router;
