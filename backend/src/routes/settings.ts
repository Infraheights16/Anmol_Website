// GET /api/settings - the shop's rules the website needs: delivery fees,
// free-delivery amount, pincodes, slots, quantity limit, contact details.
// The cart and checkout show prices from this, so they always match what
// the server will charge.

import { Router } from "express";
import { publicCache } from "../middleware/publicCache";
import { getSettings, publicSettings } from "../services/settings";

export const settingsRoutes = Router();

// Shared cache: see middleware/publicCache.ts.
settingsRoutes.get("/", publicCache, async (_req, res) => {
  res.json({ settings: publicSettings(await getSettings()) });
});
