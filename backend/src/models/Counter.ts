// Gives out increasing numbers (ANM-1001, ANM-1002, ...) safely.
//
// Why not "count the orders and add 1"? Two customers ordering at the same
// moment would both count 5 and both get ANM-1006. $inc is ATOMIC: MongoDB
// does the read-and-add as one step, so each caller gets a different number.

import { Schema, model } from "mongoose";

interface ICounter {
  _id: string; // the counter's name, e.g. "order"
  seq: number;
}

const counterSchema = new Schema<ICounter>({
  _id: { type: String },
  seq: { type: Number, default: 0 },
});

export const Counter = model<ICounter>("Counter", counterSchema);
