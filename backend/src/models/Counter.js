// Gives out increasing numbers (ANM-1001, ANM-1002, ...) safely.
//
// Why not "count the orders and add 1"? Two customers ordering at the same
// moment would both count 5 and both get ANM-1006. $inc is ATOMIC: MongoDB
// does the read-and-add as one step, so each caller gets a different number.

const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: { type: String }, // the counter's name, e.g. "order"
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", counterSchema);

/** nextSequence("order") -> 1, then 2, 3, ... (creates the counter the first time) */
async function nextSequence(name) {
  const counter = await Counter.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: "after" } // create if missing; return the UPDATED doc
  );
  return counter.seq;
}

module.exports = { Counter, nextSequence };
