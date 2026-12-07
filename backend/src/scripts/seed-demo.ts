// Fills the UAT database with realistic-looking DEMO orders and enquiries,
// so the shop owner can see the admin, dashboard and customer list in action.
//
//   npm run seed-demo:uat            only if the UAT DB has no orders yet
//   npm run seed-demo:uat -- --reset wipe UAT orders/enquiries, then refill
//
// SAFETY: refuses to run unless the database name contains "uat". It can
// never touch dev or prod data. Every demo phone starts with 90000, every
// email ends in @example.com, so demo rows are easy to spot.
//
// Prices come from the products in the database (run seed:uat first), using
// the same pricing code as real checkout.

import mongoose from "mongoose";
import { EnquiryStatus, EnquirySubject, OrderStatus, PaymentMethod, Slot } from "../../../shared";
import { MONGODB_URI } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import type { IStatusChange } from "../models/Order";
import { counterRepository } from "../repositories/counterRepository";
import { enquiryRepository } from "../repositories/enquiryRepository";
import { orderRepository } from "../repositories/orderRepository";
import { productRepository } from "../repositories/productRepository";
import { expectedDelivery } from "../services/eta";
import { priceOrder } from "../services/pricing";

const reset = process.argv.includes("--reset");
const DAYS = 14;

const CUSTOMERS = [
  { name: "Aarav Mehta", phone: "9000000101", email: "aarav@example.com", line1: "12, Sukhadia Circle Road", landmark: "Near Town Hall" },
  { name: "Priya Sharma", phone: "9000000102", email: "", line1: "B-4, Hiran Magri Sector 5", landmark: "" },
  { name: "Rohan Jain", phone: "9000000103", email: "rohan.j@example.com", line1: "33, Fatehpura Main Road", landmark: "Opp. Fatehsagar" },
  { name: "Sneha Paliwal", phone: "9000000104", email: "", line1: "7, Bhupalpura Lane 2", landmark: "Near City Park" },
  { name: "Kunal Agarwal", phone: "9000000105", email: "kunal@example.com", line1: "Flat 301, Shobhagpura Heights", landmark: "" },
  { name: "Meera Choudhary", phone: "9000000106", email: "", line1: "18, Ashok Nagar Road 4", landmark: "Behind Post Office" },
  { name: "Vikram Singh", phone: "9000000107", email: "vikram@example.com", line1: "5, Panchwati Colony", landmark: "" },
  { name: "Ananya Joshi", phone: "9000000108", email: "", line1: "22, Saheli Marg", landmark: "Near Saheliyon ki Bari" },
];

const ENQUIRIES = [
  { name: "Hotel Lake View", phone: "9000000201", email: "orders@example.com", subject: EnquirySubject.BulkOrder, message: "We need 40 trays every week for our restaurant. Can you share a bulk price and delivery days?", status: EnquiryStatus.New, daysAgo: 0 },
  { name: "Neha Rathore", phone: "9000000202", email: "neha@example.com", subject: EnquirySubject.Feedback, message: "The yolks are such a deep orange! My kids love the boiled eggs now.", status: EnquiryStatus.Replied, daysAgo: 2 },
  { name: "Sharma General Store", phone: "9000000203", email: "sharma.store@example.com", subject: EnquirySubject.Partnership, message: "Can we stock Anmol eggs at our shop in Hiran Magri? Please call.", status: EnquiryStatus.New, daysAgo: 3 },
  { name: "Ravi Kumar", phone: "9000000204", email: "ravi@example.com", subject: EnquirySubject.General, message: "Do you deliver on Sundays?", status: EnquiryStatus.Closed, daysAgo: 6 },
  { name: "Pooja Mehta", phone: "9000000205", email: "pooja@example.com", subject: EnquirySubject.Other, message: "Is there a monthly subscription option?", status: EnquiryStatus.Replied, daysAgo: 9 },
];

// Fixed "random" numbers, so every run produces the same demo data.
let seed = 42;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)] as T;

// A time `daysAgo` days back, between 8 AM and 8 PM India time.
function at(daysAgo: number, hour = 8 + Math.floor(rand() * 12)): Date {
  const d = new Date();
  d.setUTCHours(hour - 5, Math.floor(rand() * 60) - 30, 0, 0); // IST = UTC+5:30
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d > new Date() ? new Date(Date.now() - 20 * 60 * 1000) : d;
}
const later = (d: Date, minutes: number) => new Date(d.getTime() + minutes * 60 * 1000);

const FLOW = [OrderStatus.New, OrderStatus.Confirmed, OrderStatus.Packed, OrderStatus.OutForDelivery, OrderStatus.Delivered];

// Where an order of this age has got to, and its timeline.
function journey(daysAgo: number, placedAt: Date, i: number): { status: OrderStatus; history: IStatusChange[] } {
  let reached: number;
  if (daysAgo >= 2) reached = 4;
  else if (daysAgo === 1) reached = [2, 3, 4][i % 3] as number;
  else reached = [0, 0, 1, 2][i % 4] as number;

  const first: IStatusChange = { status: OrderStatus.New, at: placedAt };
  const history: IStatusChange[] = [first];
  for (let s = 1; s <= reached; s++) {
    history.push({
      status: FLOW[s] as OrderStatus,
      at: later(placedAt, s * 90),
      note: s === 1 ? "Called customer, confirmed" : undefined,
    });
  }
  // A few older orders were cancelled before they left.
  if (daysAgo >= 3 && i % 9 === 4) {
    return {
      status: OrderStatus.Cancelled,
      history: [first, { status: OrderStatus.Cancelled, at: later(placedAt, 60), note: "Customer not reachable" }],
    };
  }
  return { status: FLOW[reached] as OrderStatus, history };
}

async function main(): Promise<void> {
  await connectDB(MONGODB_URI);
  const dbName = mongoose.connection.name;
  if (!/uat/i.test(dbName)) {
    throw new Error(`Refusing to add demo data to "${dbName}". Only a database whose name contains "uat".`);
  }

  const existing = await orderRepository.count();
  if (existing > 0 && !reset) {
    throw new Error(`"${dbName}" already has ${existing} orders. Use --reset to wipe and refill it.`);
  }
  if (reset) {
    await Promise.all([orderRepository.deleteAll(), enquiryRepository.deleteAll(), counterRepository.reset("order")]);
    console.log(`[demo] Wiped orders and enquiries in "${dbName}"`);
  }

  const products = (await productRepository.listAll()).filter((p) => p.isActive);
  if (products.length === 0) throw new Error("No products. Run npm run seed:uat first.");

  // Build every order first, oldest first, so ANM numbers rise with time.
  const plans: { daysAgo: number; placedAt: Date }[] = [];
  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo--) {
    const count = 1 + Math.floor(rand() * 3) + (daysAgo % 7 === 5 ? 2 : 0); // busier weekends
    for (let k = 0; k < count; k++) plans.push({ daysAgo, placedAt: at(daysAgo) });
  }
  plans.sort((a, b) => a.placedAt.getTime() - b.placedAt.getTime());

  let made = 0;
  for (const [i, plan] of plans.entries()) {
    // Aarav is a regular: every third order is his.
    const c = CUSTOMERS[i % 3 === 0 ? 0 : Math.floor(rand() * CUSTOMERS.length)] as (typeof CUSTOMERS)[number];
    const lines = [{ productId: pick(products).id as string, quantity: 1 + Math.floor(rand() * 3) }];
    if (rand() > 0.6) lines.push({ productId: pick(products).id as string, quantity: 1 });
    const slot = rand() > 0.8 ? Slot.Express : Slot.Standard;

    const priced = await priceOrder(lines, slot);
    const { status, history } = journey(plan.daysAgo, plan.placedAt, i);

    const order = orderRepository.build({
      customer: { name: c.name, phone: c.phone, email: c.email || undefined },
      address: { line1: c.line1, landmark: c.landmark || undefined, city: "Udaipur", pincode: "313001" },
      ...priced,
      slot,
      paymentMethod: PaymentMethod.CashOnDelivery,
      status,
      statusHistory: history,
      expectedBy: expectedDelivery(plan.placedAt, slot),
      createdAt: plan.placedAt,
      updatedAt: (history[history.length - 1] as IStatusChange).at,
    });
    // The same checks and numbering as a real order; keep our back-dated times.
    await orderRepository.create(order, { keepTimestamps: true });
    made++;
  }

  for (const { daysAgo, ...fields } of ENQUIRIES) {
    await enquiryRepository.insertBackdated(fields, at(daysAgo));
  }

  console.log(`[demo] Added ${made} demo orders and ${ENQUIRIES.length} enquiries to "${dbName}"`);
}

main()
  .catch((err: Error) => {
    console.error("[demo] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
