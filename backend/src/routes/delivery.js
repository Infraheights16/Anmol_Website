// GET /api/delivery/313001 -> { pincode, valid, deliverable, message }
//
// Lets checkout tell the customer "we deliver here" (or not) as soon as
// they type the pincode, instead of after they fill the whole form.
// It's only a convenience: POST /api/orders checks the same rule again,
// because anyone can skip this call.

const express = require("express");
const { checkPincode } = require("../services/delivery");

const router = express.Router();

router.get("/:pincode", (req, res) => {
  // Always ask fresh. We used to let browsers reuse the answer for 5
  // minutes, but then a change to the delivery list (or the new "city"
  // field) didn't show up for anyone who had just checked. The request
  // is tiny, so caching saves almost nothing.
  res.set("Cache-Control", "no-store");
  res.json(checkPincode(req.params.pincode));
});

module.exports = router;
