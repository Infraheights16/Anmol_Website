// A shopper who signed in with Google. Created on their first sign-in.
//
// Keyed on Google's "sub" (a permanent id for the Google account), not on
// the email: someone can change the email of their Google account, but the
// sub never changes.

import { Schema, model, type HydratedDocument } from "mongoose";

export interface ICustomer {
  googleSub: string;
  email: string; // verified by Google
  name: string;
  picture?: string;
  lastLoginAt: Date;
  createdAt: Date;
  updatedAt: Date;
}
export type CustomerDoc = HydratedDocument<ICustomer>;

const customerSchema = new Schema<ICustomer>(
  {
    googleSub: { type: String, required: true, unique: true }, // unique index: sign-in looks it up
    email: { type: String, required: true, trim: true, lowercase: true },
    name: { type: String, trim: true, maxlength: 120, default: "" },
    picture: { type: String, trim: true },
    lastLoginAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.googleSub; // internal; the browser never needs it
        return ret;
      },
    },
  }
);

// Linking older guest orders by email, and the admin looking someone up.
customerSchema.index({ email: 1 });

export const Customer = model<ICustomer>("Customer", customerSchema);
