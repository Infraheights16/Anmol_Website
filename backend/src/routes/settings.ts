// GET /api/settings - the shop's rules the website needs: delivery fees,
// free-delivery amount, pincodes, slots, quantity limit, contact details.
// The cart and checkout show prices from this, so they always match what
// the server will charge.

import { Router } from "express";
import { getSettings, publicSettings } from "../services/settings";

export const settingsRoutes = Router();

settingsRoutes.get("/", async (_req, res) => {
  // Browsers may reuse it for a minute: a change in the admin panel shows on
  // the site within about a minute.
  res.set("Cache-Control", "public, max-age=60");
  res.json({ settings: publicSettings(await getSettings()) });
});
