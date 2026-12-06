// The shop's business rules, as DATA. They live in MongoDB (one document in
// the `settings` collection) and the owner changes them from the admin
// panel (Settings) - no developer, no deploy.
//
// The code only holds the LOGIC that applies them (deliveryFeeFor below,
// allowedNext in backend/src/services/orderFlow.ts). The values here are
// the defaults: what a fresh database starts with, and what is used for any
// setting that is missing or broken, so a bad edit can never stop orders.

import { OrderStatus, PaymentMethod, Slot } from "./enums";

export interface ServiceableArea {
  pincode: string; // "313001"
  city: string; // "Udaipur" - fills the City box at checkout
}

export interface ShopSettings {
  /** Standard delivery fee in whole rupees, under the free-delivery amount. */
  deliveryFee: number;
  /** Express delivery fee in whole rupees (never free). */
  expressFee: number;
  /** Subtotal (whole rupees) from which Standard delivery is free. */
  freeDeliveryAbove: number;
  /** Most packs of one kind in one order (stops typos like 200). */
  maxQtyPerPack: number;
  /** Where we deliver. Orders to any other pincode are refused. */
  serviceableAreas: ServiceableArea[];
  /** Delivery slots customers can choose. */
  slots: Slot[];
  /** Payment methods customers can choose. */
  paymentMethods: PaymentMethod[];
  /** Shown on every page, the PDFs and the emails. */
  contact: { phone: string; email: string };
  /**
   * Which status an order may move to next. Stored with the other rules,
   * but not editable on the Settings page: every status has its own buttons
   * and screens, so changing the flow is a planned change, not a quick edit.
   */
  orderFlow: Record<OrderStatus, OrderStatus[]>;
}

/** What GET /api/settings shows the public website (no internal rules). */
export type PublicSettings = Omit<ShopSettings, "orderFlow">;

/** The settings the admin may change on the Settings page. */
export const EDITABLE_SETTINGS = [
  "deliveryFee",
  "expressFee",
  "freeDeliveryAbove",
  "maxQtyPerPack",
  "serviceableAreas",
  "slots",
  "contact",
] as const satisfies readonly (keyof ShopSettings)[];
export type EditableSettings = Pick<ShopSettings, (typeof EDITABLE_SETTINGS)[number]>;

// PLACEHOLDERS until the client confirms them (then change them in the
// admin panel, not here).
export const DEFAULT_SETTINGS: ShopSettings = {
  deliveryFee: 40,
  expressFee: 40,
  freeDeliveryAbove: 400,
  maxQtyPerPack: 20,
  serviceableAreas: [{ pincode: "313001", city: "Udaipur" }],
  slots: [Slot.Standard, Slot.Express],
  paymentMethods: [PaymentMethod.CashOnDelivery],
  contact: { phone: "9876543210", email: "hello@anmoleggs.com" },
  orderFlow: {
    //   new -> confirmed -> packed -> out_for_delivery -> delivered
    //   cancelled: only before the order leaves
    [OrderStatus.New]: [OrderStatus.Confirmed, OrderStatus.Cancelled],
    [OrderStatus.Confirmed]: [OrderStatus.Packed, OrderStatus.Cancelled],
    [OrderStatus.Packed]: [OrderStatus.OutForDelivery, OrderStatus.Cancelled],
    [OrderStatus.OutForDelivery]: [OrderStatus.Delivered],
    [OrderStatus.Delivered]: [],
    [OrderStatus.Cancelled]: [],
  },
};

/**
 * The delivery fee for a cart. ONE function, used by the server (the real
 * total) and by the cart/checkout pages (the preview), so they can't differ.
 *   standard: free from freeDeliveryAbove, else deliveryFee
 *   express:  always expressFee
 */
export function deliveryFeeFor(
  subtotal: number,
  slot: Slot,
  s: Pick<ShopSettings, "deliveryFee" | "expressFee" | "freeDeliveryAbove">
): number {
  if (subtotal <= 0) return 0;
  if (slot === Slot.Express) return s.expressFee;
  return subtotal >= s.freeDeliveryAbove ? 0 : s.deliveryFee;
}
