// GET /api/admin/stats?days=14
//
// Numbers for the admin dashboard charts, all worked out by MongoDB's
// aggregation pipeline (Day 7: $match -> $group -> $sort) so we never load
// every order into Node just to add them up.
//
// "Order value" = total of orders that are not cancelled. With cash on
// delivery the money only arrives on delivery, so it's what customers
// ordered, not money in the bank.

const express = require("express");
const { Order, ORDER_STATUSES } = require("../../models/Order");

const router = express.Router();

const TZ = "Asia/Kolkata"; // group by Indian days, not UTC days
const ALLOWED_DAYS = [7, 14, 30, 90];

// "2026-12-01" for a Date, in Indian time.
const dayKey = (d) => d.toLocaleDateString("en-CA", { timeZone: TZ });

router.get("/", async (req, res) => {
  const asked = Number(req.query.days);
  const days = ALLOWED_DAYS.includes(asked) ? asked : 14;

  // Midnight (India) at the start of the first day in the range.
  const todayKey = dayKey(new Date());
  const from = new Date(`${todayKey}T00:00:00+05:30`);
  from.setDate(from.getDate() - (days - 1));

  const inRange = { createdAt: { $gte: from } };
  const notCancelled = { status: { $ne: "cancelled" } };

  const [daily, byStatus, byPack, cancelled] = await Promise.all([
    // One row per day that had orders: { _id: "2026-12-01", orders, value }
    Order.aggregate([
      { $match: { ...inRange, ...notCancelled } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } },
          orders: { $sum: 1 },
          value: { $sum: "$total" },
        },
      },
    ]),

    Order.aggregate([{ $match: inRange }, { $group: { _id: "$status", n: { $sum: 1 } } }]),

    // $unwind turns one order with 2 lines into 2 documents, one per line,
    // so we can add up quantities per pack.
    Order.aggregate([
      { $match: { ...inRange, ...notCancelled } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.slug",
          name: { $first: "$items.name" },
          units: { $sum: "$items.quantity" },
          value: { $sum: "$items.lineTotal" },
        },
      },
      { $sort: { units: -1 } },
    ]),

    Order.countDocuments({ ...inRange, status: "cancelled" }),
  ]);

  // Fill the days with no orders with zeros, so the chart has no gaps.
  const found = new Map(daily.map((d) => [d._id, d]));
  const series = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = dayKey(d);
    const row = found.get(key);
    series.push({ date: key, orders: row?.orders || 0, value: row?.value || 0 });
  }

  const orders = series.reduce((s, d) => s + d.orders, 0);
  const value = series.reduce((s, d) => s + d.value, 0);
  const today = series[series.length - 1];

  const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  for (const r of byStatus) statusCounts[r._id] = r.n;

  res.json({
    days,
    from: dayKey(from),
    totals: { orders, value, avgOrder: orders ? Math.round(value / orders) : 0, cancelled },
    today: { orders: today.orders, value: today.value },
    daily: series,
    byStatus: statusCounts,
    byPack: byPack.map((p) => ({ slug: p._id, name: p.name, units: p.units, value: p.value })),
  });
});

module.exports = router;
