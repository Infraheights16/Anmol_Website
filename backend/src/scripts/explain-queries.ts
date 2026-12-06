// Proves the indexes are used: runs MongoDB's explain() on the queries the
// site runs most, and prints how each one finds its documents.
//
//   npm run explain-queries
//
//   IXSCAN   = walked an index: reads only the matching entries   (good)
//   COLLSCAN = read EVERY document in the collection              (bad as data grows)
//
// "docs examined" vs "returned": with a good index the two are close.
// Run it after adding a query or an index (and after npm run migrate).

import type { Model } from "mongoose";
import { EnquiryStatus, OrderStatus } from "../../../shared";
import { MONGODB_URI } from "../config/env";
import { connectDB, disconnectDB } from "../config/db";
import { Enquiry } from "../models/Enquiry";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { orderRepository } from "../repositories/orderRepository";

interface PlanNode {
  stage?: string;
  indexName?: string;
  inputStage?: PlanNode;
  inputStages?: PlanNode[];
  queryPlan?: PlanNode;
}

// Every stage name and index name in the winning plan, e.g. "IXSCAN(status_1_createdAt_-1)".
function stages(node: PlanNode | undefined): string[] {
  if (!node) return [];
  const here = node.stage ? [node.indexName ? `${node.stage}(${node.indexName})` : node.stage] : [];
  return [
    ...here,
    ...stages(node.queryPlan),
    ...stages(node.inputStage),
    ...(node.inputStages ?? []).flatMap(stages),
  ];
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function explain(label: string, model: Model<any>, filter: object, sort: Record<string, 1 | -1> = {}) {
  const result = (await model.find(filter).sort(sort).limit(20).explain("executionStats")) as unknown as {
    queryPlanner: { winningPlan: PlanNode };
    executionStats: { totalDocsExamined: number; totalKeysExamined: number; nReturned: number };
  };
  const plan = stages(result.queryPlanner.winningPlan);
  const s = result.executionStats;
  const verdict = plan.some((p) => p.startsWith("COLLSCAN")) ? "COLLSCAN" : "index ";
  console.log(
    `${verdict}  ${label.padEnd(34)} docs examined ${String(s.totalDocsExamined).padStart(4)}, ` +
      `returned ${String(s.nReturned).padStart(3)}   ${plan.join(" <- ")}`
  );
}

async function main(): Promise<void> {
  await connectDB(MONGODB_URI);
  const newest = { createdAt: -1 } as const;
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  console.log("\nOrders");
  await explain("all, newest first", Order, {}, newest);
  await explain("status = new, newest first", Order, { status: OrderStatus.New }, newest);
  await explain("last 30 days (dashboard)", Order, { createdAt: { $gte: monthAgo } });
  await explain("search order number 1001", Order, orderRepository.searchFilter("1001") ?? {}, newest);
  await explain("search phone 90000001", Order, orderRepository.searchFilter("90000001") ?? {}, newest);
  await explain('search name "pri sha"', Order, orderRepository.searchFilter("pri sha") ?? {}, newest);
  await explain("one customer's orders (phone)", Order, { "customer.phone": "9000000101" }, newest);

  console.log("\nEnquiries");
  await explain("all, newest first", Enquiry, {}, newest);
  await explain("status = new, newest first", Enquiry, { status: EnquiryStatus.New }, newest);

  console.log("\nProducts");
  await explain("shop page (active, in order)", Product, { isActive: true }, { sortOrder: 1 });
  await explain("one pack by slug", Product, { slug: "anmol-six", isActive: true });
  console.log();
}

main()
  .catch((err: Error) => {
    console.error("[explain] failed:", err.message);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
