// The audit log of the Settings page: who changed which rule, when, and
// from what to what. Written on every save; shown under the form.

import { Schema, model, type Types } from "mongoose";

export interface ISettingsChange {
  at: Date;
  admin: { id: Types.ObjectId; email: string };
  changes: { field: string; from: unknown; to: unknown }[];
}

const settingsChangeSchema = new Schema<ISettingsChange>({
  at: { type: Date, default: Date.now },
  admin: {
    id: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    email: { type: String, required: true },
  },
  changes: [{ _id: false, field: String, from: Schema.Types.Mixed, to: Schema.Types.Mixed }],
});

// "Latest changes first" under the Settings form.
settingsChangeSchema.index({ at: -1 });

export const SettingsChange = model<ISettingsChange>("SettingsChange", settingsChangeSchema);
