import { Counter } from "../models/Counter";

export const counterRepository = {
  /** next("order") -> 1, then 2, 3, ... (creates the counter the first time). */
  async next(name: string): Promise<number> {
    const counter = await Counter.findOneAndUpdate(
      { _id: name },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: "after" } // create if missing; return the UPDATED doc
    );
    return counter.seq;
  },

  /** Start numbering again from 1 (demo data reset only). */
  async reset(name: string): Promise<void> {
    await Counter.deleteOne({ _id: name });
  },
};
