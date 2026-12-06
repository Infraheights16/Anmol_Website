// GET /api/admin/stats?days=14
//
// Numbers for the admin dashboard charts, all worked out by MongoDB's
// aggregation pipeline (see orderRepository) so we never load every order
// into Node just to add them up.
//
// "Order value" = total of orders that are not cancelled. With cash on
// delivery the money only arrives on delivery, so it's what customers
// ordered, not money in the bank.

import { Router } from "express";
import { ORDER_STATUSES, type OrderStatus } from "../../../../shared";
import { orderRepository, TZ } from "../../repositories/orderRepository";

export const statsRoutes = Router();

const ALLOWED_DAYS = [7, 14, 30, 90];

// "2026-12-01" for a Date, in Indian time.
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });

statsRoutes.get("/", async (req, res) => {
  const asked = Number(req.query.days);
  const days = ALLOWED_DAYS.includes(asked) ? asked : 14;

  // Midnight (India) at the start of the first day in the range.
  const from = new Date(`${dayKey(new Date())}T00:00:00+05:30`);
  from.setDate(from.getDate() - (days - 1));

  const [daily, byStatus, byPack, cancelled] = await Promise.all([
    orderRepository.dailyTotals(from),
    orderRepository.statusCountsSince(from),
    orderRepository.packTotalsSince(from),
    orderRepository.countCancelledSince(from),
  ]);

  // Fill the days with no orders with zeros, so the chart has no gaps.
  const found = new Map(daily.map((d) => [d._id, d]));
  const series: { date: string; orders: number; value: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    const key = dayKey(d);
    const row = found.get(key);
    series.push({ date: key, orders: row?.orders ?? 0, value: row?.value ?? 0 });
  }

  const orders = series.reduce((s, d) => s + d.orders, 0);
  const value = series.reduce((s, d) => s + d.value, 0);
  const today = series[series.length - 1] ?? { orders: 0, value: 0 };

  const statusCounts = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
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
