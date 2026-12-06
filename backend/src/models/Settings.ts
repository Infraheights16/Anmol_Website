// The shop's rules (delivery fees, pincodes, contact...), as ONE document:
// { _id: "shop", deliveryFee: 40, ... }. See shared/settings.ts for what
// each field means and the defaults.
//
// The schema only stores the values; the full checks (fee >= 0, valid
// pincodes, no duplicates...) are in services/settings.ts, which also
// falls back to the defaults for anything missing or broken.

import { Schema, model } from "mongoose";
import type { ShopSettings } from "../../../shared";

export const SETTINGS_ID = "shop";

export interface ISettings extends ShopSettings {
  _id: string;
  updatedAt: Date;
  createdAt: Date;
}

const settingsSchema = new Schema<ISettings>(
  {
    _id: { type: String, default: SETTINGS_ID },
    deliveryFee: Number,
    expressFee: Number,
    freeDeliveryAbove: Number,
    maxQtyPerPack: Number,
    serviceableAreas: { type: [{ _id: false, pincode: String, city: String }], default: undefined },
    slots: { type: [String], default: undefined },
    paymentMethods: { type: [String], default: undefined },
    contact: { phone: String, email: String },
    // { new: ["confirmed", "cancelled"], ... }: a plain object, checked in services/settings.ts
    orderFlow: { type: Schema.Types.Mixed },
  },
  { timestamps: true, minimize: false, collection: "settings" }
);

export const Settings = model<ISettings>("Settings", settingsSchema);
