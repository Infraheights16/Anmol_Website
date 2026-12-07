// An order's status as a coloured pill, for the customer's My Orders pages.
// (The admin panel has its own StatusPill in its separate chunk.)
// Colours are in MyOrders.css, one class per status.

import type { OrderStatus } from "@shared";
import { ORDER_STATUS_LABEL } from "../messages/en";

export default function OrderStatusPill({ status }: { status: OrderStatus }) {
  return <span className={`mo-pill mo-pill--${status}`}>{ORDER_STATUS_LABEL[status] ?? status}</span>;
}
