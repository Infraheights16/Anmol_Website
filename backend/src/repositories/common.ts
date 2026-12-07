// Small query helpers shared by the repositories.

import type { Model } from "mongoose";

/** One page of a list: which rows to skip and how many to return. */
export interface Page {
  skip: number;
  limit: number;
}

// { all: 24, new: 3, confirmed: 1, ... } for the filter tabs, in one
// aggregation (Day 7's $group) instead of one count per status.
export async function countByStatus<S extends string>(
  model: Model<any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  statuses: readonly S[]
): Promise<Record<S | "all", number>> {
  const rows: { _id: S; n: number }[] = await model.aggregate([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const counts = { all: 0 } as Record<S | "all", number>;
  for (const s of statuses) counts[s] = 0;
  for (const r of rows) {
    counts[r._id] = r.n;
    counts.all += r.n;
  }
  return counts;
}
