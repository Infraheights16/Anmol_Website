// GET /api/delivery/313001 -> { pincode, valid, deliverable, city, code }
//
// Lets checkout tell the customer "we deliver here" (or not) as soon as
// they type the pincode, instead of after they fill the whole form.
// It's only a convenience: POST /api/orders checks the same rule again,
// because anyone can skip this call.

import { Router } from "express";
import { checkPincode } from "../services/delivery";

export const deliveryRoutes = Router();

deliveryRoutes.get("/:pincode", async (req, res) => {
  // Always ask fresh: a change to the delivery list must show up at once.
  // The request is tiny, so caching saves almost nothing.
  res.set("Cache-Control", "no-store");
  res.json(await checkPincode(req.params.pincode));
});
