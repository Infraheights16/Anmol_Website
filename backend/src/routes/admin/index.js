// Everything under /api/admin. Login/logout are open; every route mounted
// after `router.use(requireAdmin)` needs the login cookie.

const express = require("express");
const requireAdmin = require("../../middleware/requireAdmin");
const { Order } = require("../../models/Order");
const { Enquiry } = require("../../models/Enquiry");

const router = express.Router();

// Admin answers are private and change all the time: never cache them.
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.use("/", require("./auth")); // /login, /logout, /me

// ---- The gate: nothing below runs without a valid login ----
router.use(requireAdmin);

// The sidebar badges: "3 new" orders, "1 new" enquiry.
router.get("/summary", async (req, res) => {
  const [newOrders, newEnquiries] = await Promise.all([
    Order.countDocuments({ status: "new" }),
    Enquiry.countDocuments({ status: "new" }),
  ]);
  res.json({ newOrders, newEnquiries });
});

router.use("/stats", require("./stats"));
router.use("/orders", require("./orders"));
router.use("/customers", require("./customers"));
router.use("/enquiries", require("./enquiries"));
router.use("/products", require("./products"));

module.exports = router;
