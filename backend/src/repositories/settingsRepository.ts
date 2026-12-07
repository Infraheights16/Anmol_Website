import type { ShopSettings } from "../../../shared";
import { SETTINGS_ID, Settings } from "../models/Settings";
import { SettingsChange, type ISettingsChange } from "../models/SettingsChange";

export const settingsRepository = {
  /** The stored settings document as plain data (null if never saved). */
  async load(): Promise<Partial<ShopSettings> | null> {
    return Settings.findById(SETTINGS_ID).lean<Partial<ShopSettings>>();
  },

  /** Replace the stored values (creates the document the first time). */
  async save(values: ShopSettings): Promise<void> {
    await Settings.updateOne({ _id: SETTINGS_ID }, { $set: values }, { upsert: true });
  },

  /** Seed: write the defaults only if there is no settings document yet. */
  async insertDefaultsIfMissing(defaults: ShopSettings): Promise<boolean> {
    const r = await Settings.updateOne({ _id: SETTINGS_ID }, { $setOnInsert: defaults }, { upsert: true });
    return r.upsertedCount > 0;
  },

  async recordChange(change: Omit<ISettingsChange, "at">): Promise<void> {
    await SettingsChange.create(change);
  },

  /** Latest changes first. Index: { at: -1 }. */
  recentChanges(limit = 10) {
    return SettingsChange.find().sort({ at: -1 }).limit(limit).lean();
  },
};
