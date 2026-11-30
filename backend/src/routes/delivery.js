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
  // The answer only changes when we edit config/shop.js, so browsers may
  // reuse it for 5 minutes.
  res.set("Cache-Control", "public, max-age=300");
  res.json(checkPincode(req.params.pincode));
});

module.exports = router;
