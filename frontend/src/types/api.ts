// The shapes of the JSON the backend sends. Dates arrive as ISO strings.
// Keep in step with the backend models (backend/src/models/*.ts).

import type { EnquiryStatus, EnquirySubject, ErrorCode, OrderStatus, PaymentMethod, Slot } from "@shared";

export interface Product {
  id: string;
  slug: string;
  name: string;
  eggCount: number;
  packLabel: string;
  pitch?: string;
  description?: string;
  image: string;
  tagColour?: string;
  tagName?: string;
  badge?: string | null;
  price: number;
  mrp?: number | null;
  inStock: boolean;
  /** Admin list only. */
  isActive?: boolean;
  sortOrder?: number;
}

export interface OrderItem {
  product: string;
  slug: string;
  name: string;
  packLabel: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface StatusChange {
  status: OrderStatus;
  at: string;
  note?: string;
}

export interface Address {
  line1: string;
  landmark?: string;
  city: string;
  pincode: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  /** The day it should arrive by (a calendar day: read it in UTC). Missing on old orders. */
  expectedBy?: string;
  customer: { name: string; phone: string; email?: string };
  address: Address;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  slot: Slot;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  statusHistory: StatusChange[];
  createdAt: string;
  updatedAt: string;
}

/** A row of the admin orders list (the API sends only these fields). */
export interface OrderListRow {
  id: string;
  orderNumber: string;
  customer: { name: string; phone: string; email?: string };
  address: { pincode: string };
  items: { name: string; quantity: number }[];
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  subject: EnquirySubject;
  message: string;
  status: EnquiryStatus;
  createdAt: string;
  updatedAt: string;
}

/** A shopper signed in with Google. */
export interface Customer {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

export interface Admin {
  id: string;
  email: string;
  name: string;
  lastLoginAt: string | null;
}

/** GET /api/delivery/:pincode */
export interface PincodeCheck {
  pincode: string;
  valid: boolean;
  deliverable: boolean;
  city: string | null;
  code: ErrorCode | null;
  params?: { pincodes: string[] };
}

/** { all: 24, new: 3, ... } for the admin filter tabs. */
export type StatusCounts<S extends string> = Record<S | "all", number>;

export interface CustomerRow {
  phone: string;
  name: string;
  otherNames: string[];
  email: string | null;
  address: Address;
  orders: number;
  cancelled: number;
  spent: number;
  firstOrderAt: string;
  lastOrderAt: string;
  lastOrderNumber: string;
  lastStatus: OrderStatus;
}

export type CustomerSort = "recent" | "orders" | "spent";

/** A page of an admin list. */
export interface Paged {
  total: number;
  page: number;
  pages: number;
}

/** GET /api/admin/stats */
export interface Stats {
  days: number;
  from: string;
  totals: { orders: number; value: number; avgOrder: number; cancelled: number };
  today: { orders: number; value: number };
  daily: { date: string; orders: number; value: number }[];
  byStatus: Record<OrderStatus, number>;
  byPack: { slug: string; name: string; units: number; value: number }[];
}
