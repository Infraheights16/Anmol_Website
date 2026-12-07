// GET   /api/admin/settings   the rules + the latest changes (who, when, what)
// PATCH /api/admin/settings   { deliveryFee, expressFee, freeDeliveryAbove,
//                               maxQtyPerPack, serviceableAreas, slots, contact }
//                             (any subset; all-or-nothing)

import { Router } from "express";
import { ErrorCode, type ApiErrorBody } from "../../../../shared";
import { settingsRepository } from "../../repositories/settingsRepository";
import { getSettings, updateSettings } from "../../services/settings";

export const adminSettingsRoutes = Router();

async function current() {
  const [settings, history] = await Promise.all([getSettings(), settingsRepository.recentChanges(10)]);
  return { settings, history };
}

adminSettingsRoutes.get("/", async (_req, res) => {
  res.json(await current());
});

adminSettingsRoutes.patch("/", async (req, res) => {
  // requireAdmin runs before every route here, so req.admin is set.
  const result = await updateSettings(req.body, req.admin!);
  if (!result.ok) {
    const body: ApiErrorBody = { error: { code: ErrorCode.VALIDATION_FAILED, details: result.errors } };
    res.status(400).json(body);
    return;
  }
  res.json(await current());
});
