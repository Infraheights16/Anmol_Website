// Which status an order may move to next. The LOGIC lives here; the RULES
// (which moves are allowed) are data: settings.orderFlow in the database
// (defaults in shared/settings.ts).
//
//   new -> confirmed -> packed -> out_for_delivery -> delivered
//   cancelled: only from new, confirmed or packed (never after it left)

import type { OrderStatus, ShopSettings } from "../../../shared";

type Flow = ShopSettings["orderFlow"];

export function allowedNext(status: OrderStatus, flow: Flow): readonly OrderStatus[] {
  return flow[status] ?? [];
}

export function canMove(from: OrderStatus, to: OrderStatus, flow: Flow): boolean {
  return allowedNext(from, flow).includes(to);
}
