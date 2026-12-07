// Every query on the orders collection. The indexes these rely on are
// declared in models/Order.ts; `npm run explain-queries` shows they're used.

import type { QueryFilter, PipelineStage, Types } from "mongoose";
import { ORDER_STATUSES, OrderStatus } from "../../../shared";
import { Order, type IOrder, type OrderDoc } from "../models/Order";
import { escapeRegex, wordsOf } from "../utils/text";
import { countByStatus, type Page } from "./common";
import { counterRepository } from "./counterRepository";

const FIRST_ORDER_NUMBER = 1000; // first order is ANM-1001

// The admin list only needs these fields - don't ship every address.
const LIST_FIELDS = "orderNumber customer address.pincode items.name items.quantity total status createdAt";

export const TZ = "Asia/Kolkata"; // group by Indian days, not UTC days

/**
 * The admin search box: "1048", "ANM-1048", a phone number, or names.
 * Every branch can use an index, so a search never reads every order:
 *   order number  -> exact match              (unique index on orderNumber)
 *   phone         -> anchored prefix /^98765/  (index on customer.phone)
 *   name          -> each typed word starts a word of the name, e.g.
 *                    "pri sha" finds "Priya Sharma"  (index on customer.nameWords)
 * An unanchored /sharma/i on the full name could NOT use an index: MongoDB
 * would have to read every order to look inside every name.
 */
function searchFilter(raw: string): QueryFilter<IOrder> | null {
  const q = raw.trim().slice(0, 60);
  if (!q) return null;

  const or: QueryFilter<IOrder>[] = [];
  const digits = q.replace(/\D/g, "");
  if (digits) {
    or.push({ orderNumber: `ANM-${digits}` });
    if (digits.length >= 4) or.push({ "customer.phone": { $regex: `^${digits}` } });
  }
  const words = wordsOf(q.replace(/^anm-?(?=\d)/i, "")).filter((w) => !/^\d+$/.test(w));
  if (words.length > 0) {
    or.push({ "customer.nameWords": { $all: words.map((w) => new RegExp(`^${escapeRegex(w)}`)) } });
  }
  // Nothing searchable (e.g. only punctuation): match nothing.
  return or.length > 0 ? { $or: or } : { _id: null };
}

export type CustomerSort = "recent" | "orders" | "spent";
const CUSTOMER_SORTS: Record<CustomerSort, Record<string, 1 | -1>> = {
  recent: { lastOrderAt: -1 }, // ordered most recently
  orders: { orders: -1, lastOrderAt: -1 }, // most orders
  spent: { spent: -1, lastOrderAt: -1 }, // most money
};

export interface CustomerRow {
  phone: string;
  name: string;
  otherNames: string[];
  email: string | null;
  address: IOrder["address"];
  orders: number;
  cancelled: number;
  spent: number;
  firstOrderAt: Date;
  lastOrderAt: Date;
  lastOrderNumber: string;
  lastStatus: OrderStatus;
}

export const orderRepository = {
  /** A new, unsaved order: validate it with create() below. */
  build(data: Partial<IOrder>): OrderDoc {
    return new Order({ orderNumber: "PENDING", ...data });
  },

  /**
   * Validate, THEN take the next order number, then save. Validating first
   * means a typo in the pincode doesn't use up ANM-1007 and leave a gap.
   * Throws ValidationError (-> 400) if anything is wrong.
   */
  async create(order: OrderDoc, options: { keepTimestamps?: boolean } = {}): Promise<OrderDoc> {
    await order.validate();
    // Atomic counter: two customers at the same second get different numbers.
    order.orderNumber = `ANM-${FIRST_ORDER_NUMBER + (await counterRepository.next("order"))}`;
    await order.save(options.keepTimestamps ? { timestamps: false } : {});
    return order;
  },

  async markNotified(order: OrderDoc): Promise<void> {
    order.notifiedAt = new Date();
    await order.save();
  },

  /** Admin list, newest first, optionally one status and/or a search. */
  async list({ status, q }: { status: OrderStatus | null; q: string }, page: Page) {
    const filter: QueryFilter<IOrder> = {};
    if (status) filter.status = status;
    const search = searchFilter(q);
    if (search) Object.assign(filter, search);

    // Two queries at the same time instead of one after another.
    const [orders, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(page.skip).limit(page.limit).select(LIST_FIELDS),
      Order.countDocuments(filter),
    ]);
    return { orders, total };
  },

  countByStatus() {
    return countByStatus(Order, ORDER_STATUSES);
  },

  /** Sidebar badge. Index: { status, createdAt }. */
  countNew(): Promise<number> {
    return Order.countDocuments({ status: OrderStatus.New });
  },

  findById(id: string): Promise<OrderDoc | null> {
    return Order.findById(id);
  },

  async findStatus(id: string): Promise<OrderStatus | null> {
    const order = await Order.findById(id).select("status").lean();
    return order?.status ?? null;
  },

  /**
   * Move an order from `from` to `to` in ONE atomic step, and only if its
   * status is still `from`. If it changed meanwhile (two phones open, a
   * double click), nothing matches and we return null - the caller answers
   * 409 instead of silently overwriting someone else's change.
   */
  moveStatus(id: string, from: OrderStatus, to: OrderStatus, note: string): Promise<OrderDoc | null> {
    return Order.findOneAndUpdate(
      { _id: id, status: from },
      {
        $set: { status: to },
        $push: { statusHistory: { status: to, note: note || undefined, at: new Date() } },
      },
      // returnDocument "after": the order AFTER the change (Mongoose 9's
      // name for the old `new: true`). runValidators: updates skip schema
      // checks unless asked (enum, the note's maxlength...).
      { returnDocument: "after", runValidators: true }
    );
  },

  /**
   * Customers = everyone who ordered with the same phone number, built from
   * the orders with one aggregation (guest checkout has no customers table).
   *
   * With a search, we first find the matching PHONES using the indexed
   * search above, then group only those people's orders, so a match still
   * shows the person's whole history and the database never scans every
   * order to answer one search.
   */
  async customers({ q, sort }: { q: string; sort: CustomerSort }, page: Page) {
    const pipeline: PipelineStage[] = [];
    const search = searchFilter(q);
    if (search) {
      const phones: string[] = await Order.distinct("customer.phone", search);
      pipeline.push({ $match: { "customer.phone": { $in: phones } } });
    }

    pipeline.push(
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
          cancelled: { $sum: { $cond: [{ $eq: ["$status", OrderStatus.Cancelled] }, 1, 0] } },
          // Money only from orders that weren't cancelled.
          spent: { $sum: { $cond: [{ $eq: ["$status", OrderStatus.Cancelled] }, 0, "$total"] } },
          firstOrderAt: { $min: "$createdAt" },
          lastOrderAt: { $max: "$createdAt" },
          lastOrderNumber: { $first: "$orderNumber" },
          lastStatus: { $first: "$status" },
        },
      },
      { $sort: CUSTOMER_SORTS[sort] },
      // $facet runs two pipelines on the same grouped rows: one page of
      // results AND the total count, in a single trip to the database.
      { $facet: { rows: [{ $skip: page.skip }, { $limit: page.limit }], total: [{ $count: "n" }] } }
    );

    type Grouped = Omit<CustomerRow, "phone" | "otherNames"> & { _id: string; names: string[] };
    const [result] = await Order.aggregate<{ rows: Grouped[]; total: { n: number }[] }>(pipeline);
    const customers: CustomerRow[] = (result?.rows ?? []).map(({ _id, names, ...c }) => ({
      phone: _id,
      ...c,
      otherNames: names.filter((n) => n !== c.name), // "also ordered as ..."
    }));
    return { customers, total: result?.total[0]?.n ?? 0 };
  },

  // ---- Dashboard numbers (all from the { createdAt } index range) ----

  /** One row per Indian day that had (not cancelled) orders. */
  dailyTotals(from: Date) {
    return Order.aggregate<{ _id: string; orders: number; value: number }>([
      { $match: { createdAt: { $gte: from }, status: { $ne: OrderStatus.Cancelled } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } },
          orders: { $sum: 1 },
          value: { $sum: "$total" },
        },
      },
    ]);
  },

  statusCountsSince(from: Date) {
    return Order.aggregate<{ _id: OrderStatus; n: number }>([
      { $match: { createdAt: { $gte: from } } },
      { $group: { _id: "$status", n: { $sum: 1 } } },
    ]);
  },

  /** Units and value per pack. $unwind makes one row per order line. */
  packTotalsSince(from: Date) {
    return Order.aggregate<{ _id: string; name: string; units: number; value: number }>([
      { $match: { createdAt: { $gte: from }, status: { $ne: OrderStatus.Cancelled } } },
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
    ]);
  },

  countCancelledSince(from: Date): Promise<number> {
    return Order.countDocuments({ createdAt: { $gte: from }, status: OrderStatus.Cancelled });
  },

  // ---- Customers' own orders (My Orders) ----

  /** Newest first. Index: { customerId, createdAt }. */
  listForCustomer(customerId: Types.ObjectId, limit = 50): Promise<OrderDoc[]> {
    return Order.find({ customerId }).sort({ createdAt: -1 }).limit(limit);
  },

  /** One order, only if it belongs to this customer (else null: "not found"). */
  findForCustomer(customerId: Types.ObjectId, orderNumber: string): Promise<OrderDoc | null> {
    return Order.findOne({ customerId, orderNumber });
  },

  /**
   * On sign-in: orders placed earlier as a guest with this (Google-verified)
   * email become the customer's, so they show in My Orders.
   * Index: { "customer.email": 1 }.
   */
  async linkGuestOrders(email: string, customerId: Types.ObjectId): Promise<number> {
    const r = await Order.updateMany(
      { "customer.email": email, customerId: { $exists: false } },
      { $set: { customerId } },
      { timestamps: false }
    );
    return r.modifiedCount;
  },

  // ---- Demo data (scripts/seed-demo.ts, UAT only) ----
  count(): Promise<number> {
    return Order.countDocuments();
  },
  async deleteAll(): Promise<void> {
    await Order.deleteMany({});
  },

  /** For scripts/explain-queries.ts: the same filters the routes use. */
  searchFilter,
};
