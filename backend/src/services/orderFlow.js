// Which status an order may move to next. One table, used by the admin
// API to refuse impossible moves (delivered -> new) and to tell the admin
// screen which buttons to show.
//
//   new -> confirmed -> packed -> out_for_delivery -> delivered
//   cancelled: only from new, confirmed or packed (never after it left)

const NEXT = {
  new: ["confirmed", "cancelled"],
  confirmed: ["packed", "cancelled"],
  packed: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

function allowedNext(status) {
  return NEXT[status] || [];
}

function canMove(from, to) {
  return allowedNext(from).includes(to);
}

module.exports = { allowedNext, canMove };
