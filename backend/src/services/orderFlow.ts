// Which status an order may move to next. One table, used by the admin
// API to refuse impossible moves (delivered -> new) and to tell the admin
// screen which buttons to show.
//
//   new -> confirmed -> packed -> out_for_delivery -> delivered
//   cancelled: only from new, confirmed or packed (never after it left)
//
// (Phase 2 of the v2 plan moves this table into the settings collection.)

import { OrderStatus } from "../../../shared";

// Record<OrderStatus, ...>: TypeScript refuses to compile if a status is
// missing here, so adding a status forces a decision about its moves.
const NEXT: Record<OrderStatus, readonly OrderStatus[]> = {
  [OrderStatus.New]: [OrderStatus.Confirmed, OrderStatus.Cancelled],
  [OrderStatus.Confirmed]: [OrderStatus.Packed, OrderStatus.Cancelled],
  [OrderStatus.Packed]: [OrderStatus.OutForDelivery, OrderStatus.Cancelled],
  [OrderStatus.OutForDelivery]: [OrderStatus.Delivered],
  [OrderStatus.Delivered]: [],
  [OrderStatus.Cancelled]: [],
};

export function allowedNext(status: OrderStatus): readonly OrderStatus[] {
  return NEXT[status] ?? [];
}

export function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return allowedNext(from).includes(to);
}
