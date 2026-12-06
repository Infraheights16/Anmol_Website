// Everything under /api/admin. Login/logout are open; every route mounted
// after `router.use(requireAdmin)` needs the login cookie.

import { Router } from "express";
import { requireAdmin } from "../../middleware/requireAdmin";
import { enquiryRepository } from "../../repositories/enquiryRepository";
import { orderRepository } from "../../repositories/orderRepository";
import { authRoutes } from "./auth";
import { customerRoutes } from "./customers";
import { enquiryRoutes } from "./enquiries";
import { adminOrderRoutes } from "./orders";
import { adminProductRoutes } from "./products";
import { adminSettingsRoutes } from "./settings";
import { statsRoutes } from "./stats";

export const adminRoutes = Router();

// Admin answers are private and change all the time: never cache them.
adminRoutes.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

adminRoutes.use("/", authRoutes); // /login, /logout, /me

// ---- The gate: nothing below runs without a valid login ----
adminRoutes.use(requireAdmin);

// The sidebar badges: "3 new" orders, "1 new" enquiry.
adminRoutes.get("/summary", async (_req, res) => {
  const [newOrders, newEnquiries] = await Promise.all([orderRepository.countNew(), enquiryRepository.countNew()]);
  res.json({ newOrders, newEnquiries });
});

adminRoutes.use("/stats", statsRoutes);
adminRoutes.use("/orders", adminOrderRoutes);
adminRoutes.use("/customers", customerRoutes);
adminRoutes.use("/enquiries", enquiryRoutes);
adminRoutes.use("/products", adminProductRoutes);
adminRoutes.use("/settings", adminSettingsRoutes);
